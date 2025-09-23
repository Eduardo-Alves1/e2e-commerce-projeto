import http from 'k6/http';
import { check, sleep, group } from 'k6';
import { Rate, Trend } from 'k6/metrics';
import { options, getEnvironmentConfig } from '../config/k6.config.js';

// Métricas customizadas
export const errorRate = new Rate('errors');
export const loginDuration = new Trend('login_duration');
export const checkoutDuration = new Trend('checkout_duration');

// Exporta as opções de configuração
export { options };

// Configuração do ambiente
const env = getEnvironmentConfig(__ENV.ENVIRONMENT || 'local');

export default function () {
  // Simula jornada completa do usuário
  let authToken = null;
  
  group('1. Navegação inicial', function () {
    // Acessa página inicial
    let response = http.get(`${env.baseUrl}/`);
    check(response, {
      'Homepage carregou': (r) => r.status === 200,
    }) || errorRate.add(1);
    
    sleep(2); // Simula tempo de leitura
  });

  group('2. Busca e navegação de produtos', function () {
    // Lista produtos
    let response = http.get(`${env.apiUrl}/products`);
    check(response, {
      'Lista de produtos carregou': (r) => r.status === 200,
    }) || errorRate.add(1);
    
    sleep(1);
    
    // Busca por categoria
    response = http.get(`${env.apiUrl}/products?category=electronics`);
    check(response, {
      'Busca por categoria funcionou': (r) => r.status === 200,
    }) || errorRate.add(1);
    
    sleep(2);
    
    // Visualiza produto específico
    response = http.get(`${env.apiUrl}/products/1`);
    check(response, {
      'Detalhes do produto carregaram': (r) => r.status === 200,
    }) || errorRate.add(1);
    
    sleep(3); // Tempo analisando produto
  });

  group('3. Autenticação', function () {
    const loginStart = Date.now();
    
    // Tenta fazer login
    const loginPayload = {
      email: 'test@example.com',
      password: 'password123'
    };
    
    let response = http.post(`${env.apiUrl}/auth/login`, JSON.stringify(loginPayload), {
      headers: { 'Content-Type': 'application/json' },
    });
    
    const loginEnd = Date.now();
    loginDuration.add(loginEnd - loginStart);
    
    if (check(response, {
      'Login realizado com sucesso': (r) => r.status === 200 || r.status === 201,
    })) {
      // Extrai token se disponível
      try {
        const loginData = response.json();
        authToken = loginData.token || loginData.accessToken;
      } catch (e) {
        console.warn('Não foi possível extrair token do login');
      }
    } else {
      errorRate.add(1);
    }
    
    sleep(1);
  });

  group('4. Carrinho de compras', function () {
    const headers = authToken ? {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    } : {
      'Content-Type': 'application/json'
    };
    
    // Adiciona produto ao carrinho
    const cartPayload = {
      productId: 1,
      quantity: 2
    };
    
    let response = http.post(`${env.apiUrl}/cart/add`, JSON.stringify(cartPayload), {
      headers: headers,
    });
    
    check(response, {
      'Produto adicionado ao carrinho': (r) => r.status === 200 || r.status === 201,
    }) || errorRate.add(1);
    
    sleep(1);
    
    // Visualiza carrinho
    response = http.get(`${env.apiUrl}/cart`, {
      headers: headers,
    });
    
    check(response, {
      'Carrinho carregado': (r) => r.status === 200,
    }) || errorRate.add(1);
    
    sleep(2);
  });

  group('5. Processo de checkout', function () {
    const checkoutStart = Date.now();
    
    const headers = authToken ? {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`
    } : {
      'Content-Type': 'application/json'
    };
    
    // Simula processo de checkout
    const checkoutPayload = {
      shippingAddress: {
        street: 'Rua Exemplo, 123',
        city: 'São Paulo',
        zipCode: '01234-567'
      },
      paymentMethod: 'credit_card'
    };
    
    let response = http.post(`${env.apiUrl}/checkout`, JSON.stringify(checkoutPayload), {
      headers: headers,
    });
    
    const checkoutEnd = Date.now();
    checkoutDuration.add(checkoutEnd - checkoutStart);
    
    check(response, {
      'Checkout realizado': (r) => r.status === 200 || r.status === 201,
    }) || errorRate.add(1);
    
    sleep(2);
  });

  // Pausa entre iterações
  sleep(Math.random() * 3 + 1); // 1-4 segundos aleatórios
}

export function setup() {
  console.log('=== Iniciando Teste de Jornada do Usuário ===');
  console.log(`Ambiente: ${__ENV.ENVIRONMENT || 'local'}`);
  console.log(`Base URL: ${env.baseUrl}`);
  console.log(`API URL: ${env.apiUrl}`);
  
  return { startTime: new Date() };
}

export function teardown(data) {
  const endTime = new Date();
  const duration = (endTime - data.startTime) / 1000;
  console.log('=== Teste de Jornada Finalizado ===');
  console.log(`Duração total: ${duration}s`);
}