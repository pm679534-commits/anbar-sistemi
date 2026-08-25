import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

interface SalesTrendData {
  product_id: string;
  product_name: string;
  monthly_sales: { month: string; quantity: number; revenue: number }[];
}

interface ReorderPrediction {
  product_id: string;
  product_name: string;
  current_stock: number;
  avg_daily_sales: number;
  days_until_stockout: number;
  recommended_reorder_quantity: number;
  urgency: 'critical' | 'high' | 'medium' | 'low';
}

interface TrendAnalysis {
  summary: string;
  trends: string[];
  recommendations: string[];
  predicted_revenue_next_month: number | null;
  confidence: 'high' | 'medium' | 'low';
}

interface GeminiServiceConfig {
  maxRetries: number;
  retryDelayMs: number;
}

class GeminiService {
  private model: GenerativeModel | null = null;
  private config: GeminiServiceConfig = {
    maxRetries: 2,
    retryDelayMs: 1000,
  };

  private getModel(): GenerativeModel | null {
    if (!process.env.GEMINI_API_KEY) {
      return null;
    }

    if (!this.model) {
      try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        this.model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
      } catch {
        return null;
      }
    }

    return this.model;
  }

  private async withRetry<T>(fn: () => Promise<T>): Promise<T | null> {
    for (let attempt = 0; attempt <= this.config.maxRetries; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === this.config.maxRetries) {
          console.error('Gemini API error after retries:', error);
          return null;
        }
        await new Promise(resolve => setTimeout(resolve, this.config.retryDelayMs * (attempt + 1)));
      }
    }
    return null;
  }

  async analyzeSalesTrends(data: SalesTrendData[]): Promise<TrendAnalysis> {
    const fallback: TrendAnalysis = {
      summary: 'Анализ недоступен. Проверьте конфигурацию AI сервиса.',
      trends: [],
      recommendations: ['Убедитесь, что GEMINI_API_KEY настроен корректно'],
      predicted_revenue_next_month: null,
      confidence: 'low',
    };

    const model = this.getModel();
    if (!model) return fallback;

    const prompt = `
Ты — аналитик продаж. Проанализируй следующие данные о продажах товаров за последние месяцы.

Данные продаж:
${JSON.stringify(data, null, 2)}

Дай подробный анализ в формате JSON:
{
  "summary": "Краткое описание общей картины продаж (1-2 предложения)",
  "trends": ["Тренд 1", "Тренд 2", "Тренд 3"],
  "recommendations": ["Рекомендация 1", "Рекомендация 2", "Рекомендация 3"],
  "predicted_revenue_next_month": числовое значение или null,
  "confidence": "high" | "medium" | "low"
}

Отвечай только JSON, без дополнительного текста.`;

    const result = await this.withRetry(async () => {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Invalid JSON response');
      return JSON.parse(jsonMatch[0]) as TrendAnalysis;
    });

    return result || fallback;
  }

  async predictReorders(stockData: {
    product_id: string;
    product_name: string;
    current_stock: number;
    movements: { date: string; quantity: number; type: string }[];
    reorder_point: number;
  }[]): Promise<ReorderPrediction[]> {
    const fallback: ReorderPrediction[] = stockData.map(item => {
      const salesMovements = item.movements.filter(m => m.type === 'sale');
      const totalSales = salesMovements.reduce((sum, m) => sum + Math.abs(m.quantity), 0);
      const days = salesMovements.length > 0 ? 30 : 1;
      const avgDailySales = totalSales / days;
      const daysUntilStockout = avgDailySales > 0 ? Math.floor(item.current_stock / avgDailySales) : 999;

      return {
        product_id: item.product_id,
        product_name: item.product_name,
        current_stock: item.current_stock,
        avg_daily_sales: parseFloat(avgDailySales.toFixed(2)),
        days_until_stockout: daysUntilStockout,
        recommended_reorder_quantity: Math.max(30, Math.ceil(avgDailySales * 30)),
        urgency: daysUntilStockout <= 7 ? 'critical' : daysUntilStockout <= 14 ? 'high' : daysUntilStockout <= 30 ? 'medium' : 'low',
      };
    });

    const model = this.getModel();
    if (!model) return fallback;

    const prompt = `
Ты — специалист по управлению запасами. Проанализируй данные о текущих остатках и движении товаров.

Данные:
${JSON.stringify(stockData, null, 2)}

Для каждого товара определи:
1. Среднедневные продажи
2. Прогнозируемое количество дней до конца запасов
3. Рекомендуемое количество для дозаказа
4. Срочность пополнения: critical (менее 7 дней), high (7-14 дней), medium (14-30 дней), low (более 30 дней)

Ответь в формате JSON массива:
[{
  "product_id": "id",
  "product_name": "name",
  "current_stock": число,
  "avg_daily_sales": число,
  "days_until_stockout": число,
  "recommended_reorder_quantity": число,
  "urgency": "critical|high|medium|low"
}]

Только JSON, без дополнительного текста.`;

    const result = await this.withRetry(async () => {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\[[\s\S]*\]/);
      if (!jsonMatch) throw new Error('Invalid JSON response');
      return JSON.parse(jsonMatch[0]) as ReorderPrediction[];
    });

    return result || fallback;
  }

  async generateProductDescription(productInfo: {
    name: string;
    category?: string;
    brand?: string;
    attributes?: Record<string, string>;
    keywords?: string[];
  }): Promise<{ description: string; short_description: string }> {
    const fallback = {
      description: `${productInfo.name}${productInfo.brand ? ` от ${productInfo.brand}` : ''}. Профессиональный товар высокого качества.`,
      short_description: productInfo.name,
    };

    const model = this.getModel();
    if (!model) return fallback;

    const prompt = `
Создай профессиональное описание товара для интернет-магазина/склада.

Информация о товаре:
- Название: ${productInfo.name}
${productInfo.category ? `- Категория: ${productInfo.category}` : ''}
${productInfo.brand ? `- Бренд: ${productInfo.brand}` : ''}
${productInfo.attributes ? `- Характеристики: ${JSON.stringify(productInfo.attributes)}` : ''}
${productInfo.keywords ? `- Ключевые слова: ${productInfo.keywords.join(', ')}` : ''}

Создай:
1. Полное описание (3-5 предложений, с акцентом на преимущества)
2. Краткое описание (1 предложение, до 100 символов)

Ответь в формате JSON:
{
  "description": "полное описание",
  "short_description": "краткое описание"
}

Только JSON, на русском языке.`;

    const result = await this.withRetry(async () => {
      const response = await model.generateContent(prompt);
      const text = response.response.text();
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (!jsonMatch) throw new Error('Invalid JSON response');
      return JSON.parse(jsonMatch[0]) as { description: string; short_description: string };
    });

    return result || fallback;
  }
}

// Export singleton instance
export const geminiService = new GeminiService();
