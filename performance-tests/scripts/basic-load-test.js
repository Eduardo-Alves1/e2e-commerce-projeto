import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';
import { options, getEnvironmentConfig } from '../config/k6.config.js';

// Métricas customizadas
export const errorRate = new Rate('errors');

// Exporta as opções de configuração
export { options };

// Configuração do ambiente
const env = getEnvironmentConfig(__ENV.ENVIRONMENT || 'local');

export default function () {
  // Teste da página inicial
  let response = http.get(`${env.baseUrl}/`);
  
  check(response, {
    'Homepage status is 200': (r) => r.status === 200,
    'Homepage loads in < 2s': (r) => r.timings.duration < 2000,
  }) || errorRate.add(1);

  sleep(1);

  // Teste da API - listar produtos
  response = http.get(`${env.apiUrl}/products`);
  
  check(response, {
    'Products API status is 200': (r) => r.status === 200,
    'Products API response time < 1s': (r) => r.timings.duration < 1000,
    'Products API returns data': (r) => {
      try {
        const data = r.json();
        return data.success && data.data && data.data.content && data.data.content.length > 0;
      } catch (e) {
        console.error('Erro ao parsear JSON da API de produtos:', e);
        return false;
      }
    },
  }) || errorRate.add(1);

  sleep(1);

  // Teste de busca de produto específico
  const productId = 1;
  response = http.get(`${env.apiUrl}/products/${productId}`);
  
  check(response, {
    'Product detail status is 200': (r) => r.status === 200,
    'Product detail response time < 500ms': (r) => r.timings.duration < 500,
    'Product has required fields': (r) => {
      try {
        const data = r.json();
        // Assumindo que a resposta individual também segue o padrão {success, data: {produto}}
        const product = data.data || data;
        return product.id && product.title && product.price;
      } catch (e) {
        console.error('Erro ao parsear JSON do produto:', e);
        return false;
      }
    },
  }) || errorRate.add(1);

  sleep(1);
}

// Função de setup (executada uma vez no início)
export function setup() {
  console.log(`Iniciando testes no ambiente: ${__ENV.ENVIRONMENT || 'local'}`);
  console.log(`Base URL: ${env.baseUrl}`);
  console.log(`API URL: ${env.apiUrl}`);
  
  // Verifica se o serviço está disponível
  const response = http.get(`${env.baseUrl}/health`, { timeout: '10s' });
  if (response.status !== 200) {
    console.warn('Serviço pode não estar disponível. Continuando com os testes...');
  }
  
  return { startTime: new Date() };
}

// Função de teardown (executada uma vez no final)
export function teardown(data) {
  const endTime = new Date();
  const duration = (endTime - data.startTime) / 1000;
  console.log(`Testes finalizados. Duração total: ${duration}s`);
}