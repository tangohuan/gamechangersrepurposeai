/**
 * Gumroad API Client
 */

const GUMROAD_API_BASE = 'https://api.gumroad.com/v2';

class GumroadAPI {
  constructor(accessToken) {
    this.accessToken = accessToken;
  }

  async request(endpoint, options = {}) {
    const url = new URL(`${GUMROAD_API_BASE}${endpoint}`);
    url.searchParams.append('access_token', this.accessToken);
    
    if (options.params) {
      Object.entries(options.params).forEach(([key, value]) => {
        if (value !== undefined && value !== null) {
          url.searchParams.append(key, value);
        }
      });
    }

    const fetchOptions = {
      method: options.method || 'GET',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/x-www-form-urlencoded',
        ...options.headers
      }
    };

    if (options.body && options.method !== 'GET') {
      const params = new URLSearchParams();
      Object.entries(options.body).forEach(([key, value]) => {
        params.append(key, value);
      });
      fetchOptions.body = params.toString();
    }

    const response = await fetch(url.toString(), fetchOptions);
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gumroad API Error ${response.status}: ${errorText}`);
    }

    return await response.json();
  }

  async getUser() {
    return this.request('/user');
  }

  async getProducts() {
    return this.request('/products');
  }

  async getProduct(productId) {
    return this.request(`/products/${productId}`);
  }

  async deleteProduct(productId) {
    return this.request(`/products/${productId}`, { method: 'DELETE' });
  }

  async getSales(options = {}) {
    const params = {};
    if (options.after) params.after = options.after;
    if (options.before) params.before = options.before;
    if (options.page) params.page = options.page;
    return this.request('/sales', { params });
  }

  async getSubscribers(productId, options = {}) {
    const params = {};
    if (options.page) params.page = options.page;
    return this.request(`/products/${productId}/subscribers`, { params });
  }

  async verifyLicense(productPermalink, licenseKey, incrementUsesCount = true) {
    return this.request('/licenses/verify', {
      method: 'POST',
      body: {
        product_permalink: productPermalink,
        license_key: licenseKey,
        increment_uses_count: incrementUsesCount
      }
    });
  }

  async enableLicense(productPermalink, licenseKey) {
    return this.request('/licenses/enable', {
      method: 'PUT',
      body: {
        product_permalink: productPermalink,
        license_key: licenseKey
      }
    });
  }

  async disableLicense(productPermalink, licenseKey) {
    return this.request('/licenses/disable', {
      method: 'PUT',
      body: {
        product_permalink: productPermalink,
        license_key: licenseKey
      }
    });
  }

  async getOfferCodes(productId) {
    return this.request(`/products/${productId}/offer_codes`);
  }
}

module.exports = { GumroadAPI };