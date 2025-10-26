/**
 * SEOGenerator - Генератор SEO разметки и структурированных данных
 * 
 * Создает JSON-LD разметку, мета-теги и структурированные данные
 * для улучшения SEO и отображения в поисковых системах.
 */

class SEOGenerator {
  constructor() {
    this.schemaTypes = {
      article: 'Article',
      howTo: 'HowTo',
      faq: 'FAQPage',
      organization: 'Organization',
      financialProduct: 'FinancialProduct'
    };
  }

  /**
   * Генерация JSON-LD разметки для статьи
   */
  generateArticleJsonLd(content, metadata) {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": this.schemaTypes.article,
      "headline": metadata.title || content.title,
      "description": metadata.metaDescription || this.extractDescription(content),
      "author": {
        "@type": "Person",
        "name": "Финансовый эксперт"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Content Fabric",
        "logo": {
          "@type": "ImageObject",
          "url": "https://content-fabric.com/logo.png"
        }
      },
      "datePublished": metadata.createdAt || new Date().toISOString(),
      "dateModified": new Date().toISOString(),
      "mainEntityOfPage": {
        "@type": "WebPage",
        "@id": metadata.url || "https://content-fabric.com/article"
      },
      "articleSection": "Финансы",
      "keywords": metadata.keywords || [],
      "wordCount": metadata.wordCount || 0,
      "timeRequired": `PT${metadata.estimatedReadTime || 5}M`
    };

    // Добавляем изображение, если есть
    if (metadata.image) {
      jsonLd.image = {
        "@type": "ImageObject",
        "url": metadata.image
      };
    }

    return jsonLd;
  }

  /**
   * Генерация JSON-LD для FAQ
   */
  generateFAQJsonLd(faqItems) {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": this.schemaTypes.faq,
      "mainEntity": faqItems.map(item => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    };

    return jsonLd;
  }

  /**
   * Генерация JSON-LD для HowTo (пошагового руководства)
   */
  generateHowToJsonLd(steps, metadata) {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": this.schemaTypes.howTo,
      "name": metadata.title,
      "description": metadata.metaDescription,
      "totalTime": `PT${metadata.estimatedReadTime || 10}M`,
      "supply": metadata.supplies || [],
      "tool": metadata.tools || [],
      "step": steps.map((step, index) => ({
        "@type": "HowToStep",
        "position": index + 1,
        "name": step.name,
        "text": step.description,
        "url": step.url || undefined
      }))
    };

    return jsonLd;
  }

  /**
   * Генерация JSON-LD для финансового продукта
   */
  generateFinancialProductJsonLd(productInfo) {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": this.schemaTypes.financialProduct,
      "name": productInfo.name,
      "description": productInfo.description,
      "provider": {
        "@type": "Organization",
        "name": productInfo.provider || "Банк"
      },
      "category": "Финансовые услуги",
      "feesAndCommissionsSpecification": {
        "@type": "UnitPriceSpecification",
        "price": productInfo.fee || "0",
        "priceCurrency": "RUB"
      }
    };

    return jsonLd;
  }

  /**
   * Генерация мета-тегов для HTML
   */
  generateMetaTags(content, metadata) {
    const metaTags = {
      title: metadata.title || this.extractTitle(content),
      description: metadata.metaDescription || this.extractDescription(content),
      keywords: metadata.keywords?.join(', ') || '',
      author: 'Content Fabric',
      robots: 'index, follow',
      'og:title': metadata.title || this.extractTitle(content),
      'og:description': metadata.metaDescription || this.extractDescription(content),
      'og:type': 'article',
      'og:url': metadata.url || 'https://content-fabric.com/article',
      'og:site_name': 'Content Fabric',
      'twitter:card': 'summary_large_image',
      'twitter:title': metadata.title || this.extractTitle(content),
      'twitter:description': metadata.metaDescription || this.extractDescription(content)
    };

    return metaTags;
  }

  /**
   * Генерация структурированных данных для поисковиков
   */
  generateStructuredData(content, metadata, type = 'article') {
    const structuredData = {
      jsonLd: this.generateArticleJsonLd(content, metadata),
      metaTags: this.generateMetaTags(content, metadata),
      breadcrumbs: this.generateBreadcrumbs(metadata),
      faq: metadata.faq ? this.generateFAQJsonLd(metadata.faq) : null,
      howTo: metadata.howTo ? this.generateHowToJsonLd(metadata.howTo.steps, metadata) : null
    };

    return structuredData;
  }

  /**
   * Генерация хлебных крошек
   */
  generateBreadcrumbs(metadata) {
    return {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Главная",
          "item": "https://content-fabric.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Финансы",
          "item": "https://content-fabric.com/finance"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": metadata.title || "Статья",
          "item": metadata.url || "https://content-fabric.com/article"
        }
      ]
    };
  }

  /**
   * Извлечение заголовка из контента
   */
  extractTitle(content) {
    if (typeof content === 'string') {
      const lines = content.split('\n');
      const firstLine = lines.find(line => line.trim().length > 0);
      return firstLine?.trim().substring(0, 60) || 'Финансовая статья';
    }
    return content.title || 'Финансовая статья';
  }

  /**
   * Извлечение описания из контента
   */
  extractDescription(content) {
    if (typeof content === 'string') {
      // Ищем первое предложение длиной 150-160 символов
      const sentences = content.split(/[.!?]/);
      let description = '';
      
      for (const sentence of sentences) {
        if (description.length + sentence.length <= 160) {
          description += sentence + '.';
        } else {
          break;
        }
      }
      
      return description.trim() || content.substring(0, 160) + '...';
    }
    return content.description || 'Финансовая статья с практическими рекомендациями';
  }

  /**
   * Генерация HTML с SEO разметкой
   */
  generateSEOHTML(content, structuredData) {
    let html = '<!DOCTYPE html>\n<html lang="ru">\n<head>\n';
    
    // Мета-теги
    html += `<title>${structuredData.metaTags.title}</title>\n`;
    html += `<meta name="description" content="${structuredData.metaTags.description}">\n`;
    html += `<meta name="keywords" content="${structuredData.metaTags.keywords}">\n`;
    html += `<meta name="author" content="${structuredData.metaTags.author}">\n`;
    html += `<meta name="robots" content="${structuredData.metaTags.robots}">\n`;
    
    // Open Graph
    html += `<meta property="og:title" content="${structuredData.metaTags['og:title']}">\n`;
    html += `<meta property="og:description" content="${structuredData.metaTags['og:description']}">\n`;
    html += `<meta property="og:type" content="${structuredData.metaTags['og:type']}">\n`;
    html += `<meta property="og:url" content="${structuredData.metaTags['og:url']}">\n`;
    
    // Twitter Card
    html += `<meta name="twitter:card" content="${structuredData.metaTags['twitter:card']}">\n`;
    html += `<meta name="twitter:title" content="${structuredData.metaTags['twitter:title']}">\n`;
    html += `<meta name="twitter:description" content="${structuredData.metaTags['twitter:description']}">\n`;
    
    html += '</head>\n<body>\n';
    
    // JSON-LD разметка
    html += `<script type="application/ld+json">\n${JSON.stringify(structuredData.jsonLd, null, 2)}\n</script>\n`;
    
    if (structuredData.breadcrumbs) {
      html += `<script type="application/ld+json">\n${JSON.stringify(structuredData.breadcrumbs, null, 2)}\n</script>\n`;
    }
    
    if (structuredData.faq) {
      html += `<script type="application/ld+json">\n${JSON.stringify(structuredData.faq, null, 2)}\n</script>\n`;
    }
    
    if (structuredData.howTo) {
      html += `<script type="application/ld+json">\n${JSON.stringify(structuredData.howTo, null, 2)}\n</script>\n`;
    }
    
    // Контент
    html += `<article>\n${content}\n</article>\n`;
    html += '</body>\n</html>';
    
    return html;
  }
}

module.exports = SEOGenerator;
