import { check } from 'k6';

/**
 * Gera dados de teste aleatórios
 */
export class TestDataGenerator {
  static randomEmail() {
    const domains = ['example.com', 'test.com', 'demo.org'];
    const randomString = Math.random().toString(36).substring(7);
    const domain = domains[Math.floor(Math.random() * domains.length)];
    return `user_${randomString}@${domain}`;
  }

  static randomString(length = 8) {
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return result;
  }

  static randomNumber(min = 1, max = 100) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  static randomProduct() {
    const products = [
      { id: 1, name: 'Smartphone', price: 599.99 },
      { id: 2, name: 'Laptop', price: 1299.99 },
      { id: 3, name: 'Headphones', price: 199.99 },
      { id: 4, name: 'Tablet', price: 399.99 },
      { id: 5, name: 'Smart Watch', price: 299.99 }
    ];
    return products[Math.floor(Math.random() * products.length)];
  }
}

/**
 * Validadores comuns para respostas HTTP
 */
export class ResponseValidators {
  static isSuccessful(response) {
    return check(response, {
      'Status é 2xx': (r) => r.status >= 200 && r.status < 300,
    });
  }

  static hasValidJSON(response) {
    return check(response, {
      'Resposta é JSON válido': (r) => {
        try {
          JSON.parse(r.body);
          return true;
        } catch (e) {
          return false;
        }
      },
    });
  }

  static responseTimeUnder(response, maxTime) {
    return check(response, {
      [`Tempo de resposta < ${maxTime}ms`]: (r) => r.timings.duration < maxTime,
    });
  }

  static hasRequiredFields(response, fields) {
    return check(response, {
      'Contém campos obrigatórios': (r) => {
        try {
          const data = r.json();
          return fields.every(field => data.hasOwnProperty(field));
        } catch (e) {
          return false;
        }
      },
    });
  }
}

/**
 * Utilitários para autenticação
 */
export class AuthUtils {
  static createAuthHeaders(token) {
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    };
  }

  static extractToken(loginResponse) {
    try {
      const data = loginResponse.json();
      return data.token || data.accessToken || data.authToken;
    } catch (e) {
      console.warn('Não foi possível extrair token da resposta');
      return null;
    }
  }
}

/**
 * Simulador de comportamento humano
 */
export class UserBehavior {
  static thinkTime(min = 1, max = 3) {
    const time = Math.random() * (max - min) + min;
    return time;
  }

  static readingTime(contentLength = 100) {
    // Simula tempo de leitura baseado no tamanho do conteúdo
    // Aproximadamente 200 palavras por minuto
    const wordsPerMinute = 200;
    const estimatedWords = contentLength / 5; // 5 caracteres por palavra em média
    const readingTimeMinutes = estimatedWords / wordsPerMinute;
    return Math.max(readingTimeMinutes * 60, 1); // Mínimo 1 segundo
  }

  static randomPause() {
    // Pausa aleatória entre 0.5 e 2 segundos
    return Math.random() * 1.5 + 0.5;
  }
}

/**
 * Utilitários para relatórios e logging
 */
export class ReportUtils {
  static logTestStart(testName, environment) {
    console.log(`\n=== ${testName} ===`);
    console.log(`Ambiente: ${environment}`);
    console.log(`Início: ${new Date().toISOString()}`);
    console.log('========================\n');
  }

  static logTestEnd(testName, startTime) {
    const endTime = new Date();
    const duration = (endTime - startTime) / 1000;
    console.log(`\n=== ${testName} Finalizado ===`);
    console.log(`Duração: ${duration}s`);
    console.log(`Fim: ${endTime.toISOString()}`);
    console.log('================================\n');
  }

  static logError(context, error) {
    console.error(`[ERRO] ${context}: ${error}`);
  }

  static logWarning(context, message) {
    console.warn(`[AVISO] ${context}: ${message}`);
  }
}

/**
 * Configurações de cenários pré-definidos
 */
export const ScenarioConfigs = {
  smoke: {
    executor: 'constant-vus',
    vus: 1,
    duration: '30s',
  },
  
  load: {
    executor: 'ramping-vus',
    startVUs: 1,
    stages: [
      { duration: '30s', target: 10 },
      { duration: '1m', target: 10 },
      { duration: '30s', target: 0 },
    ],
  },
  
  stress: {
    executor: 'ramping-vus',
    startVUs: 1,
    stages: [
      { duration: '1m', target: 20 },
      { duration: '2m', target: 20 },
      { duration: '1m', target: 50 },
      { duration: '2m', target: 50 },
      { duration: '1m', target: 0 },
    ],
  },
  
  spike: {
    executor: 'ramping-vus',
    startVUs: 1,
    stages: [
      { duration: '30s', target: 10 },
      { duration: '10s', target: 100 },
      { duration: '30s', target: 10 },
      { duration: '30s', target: 0 },
    ],
  },
};