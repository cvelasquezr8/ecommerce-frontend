import { OrderStatus } from '../types';

// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

// JWT token management
let authToken: string | null = null;
let tokenExpirationCallback: (() => void) | null = null;

export const setAuthToken = (token: string) => {
	authToken = token;
};

export const clearAuthToken = () => {
	authToken = null;
};

export const setTokenExpirationCallback = (callback: () => void) => {
	tokenExpirationCallback = callback;
};

// Helper function to check if token is expired
const isTokenExpired = (token: string): boolean => {
	try {
		const payload = JSON.parse(atob(token.split('.')[1]));
		return Date.now() >= payload.exp * 1000;
	} catch {
		return true;
	}
};

// Helper function to make HTTP requests
const makeRequest = async (
	url: string,
	options: RequestInit = {},
): Promise<any> => {
	const config: RequestInit = {
		headers: {
			'Content-Type': 'application/json',
			...options.headers,
		},
		...options,
	};
	// Add authorization header if token exists
	if (authToken && !isTokenExpired(authToken)) {
		config.headers = {
			...config.headers,
			Authorization: `Bearer ${authToken}`,
		};
	} else if (authToken && isTokenExpired(authToken)) {
		clearAuthToken();
		if (tokenExpirationCallback) {
			tokenExpirationCallback();
		}
		throw new Error('Token expired');
	}

	const response = await fetch(`${API_BASE_URL}${url}`, config);

	if (!response.ok) {
		if (response.status === 401) {
			clearAuthToken();
			if (tokenExpirationCallback) {
				tokenExpirationCallback();
			}
			throw new Error('Unauthorized');
		}

		const errorData = await response
			.json()
			.catch(() => ({ message: 'Request failed' }));
		throw new Error(errorData.message || `HTTP ${response.status}`);
	}

	const text = await response.text();
	if (!text) return null;

	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
};

// Helper function to make authenticated requests
const makeAuthenticatedRequest = async (
	url: string,
	options: RequestInit = {},
): Promise<any> => {
	if (!authToken) {
		throw new Error('No authentication token');
	}

	if (isTokenExpired(authToken)) {
		clearAuthToken();
		if (tokenExpirationCallback) {
			tokenExpirationCallback();
		}
		throw new Error('Token expired');
	}

	return makeRequest(url, options);
};

class API {
	// Auth endpoints
	async login(
		email: string,
		password: string,
	): Promise<{ user: any; token: string } | null> {
		try {
			const response = await makeRequest('/auth/login', {
				method: 'POST',
				body: JSON.stringify({ email, password }),
			});

			if (response.user.token) {
				setAuthToken(response.user.token);
				const role = response.user.roles[0];
				response.user.role = role;
				return response;
			}

			return null;
		} catch (error) {
			console.error('Login failed:', error);
			return null;
		}
	}

	async register(userData: any): Promise<{ user: any; token: string }> {
		try {
			const roleUser = ['user'];

			await makeRequest('/auth/register', {
				method: 'POST',
				body: JSON.stringify({ ...userData, roles: roleUser }),
			});

			const response = await this.login(
				userData.email,
				userData.password,
			);
			if (!response) {
				throw new Error('Registration failed');
			}

			return response;
		} catch (error) {
			console.error('Registration failed:', error);
			throw error;
		}
	}

	// Product endpoints
	async getProducts(): Promise<any[]> {
		const response = await makeAuthenticatedRequest('/product');
		return response.products || [];
	}

	async getProduct(id: string): Promise<any | null> {
		try {
			return await makeAuthenticatedRequest(`/product/${id}`);
		} catch (error) {
			if (error instanceof Error && error.message.includes('404')) {
				return null;
			}
			throw error;
		}
	}

	async createProduct(productData: any): Promise<any> {
		return makeAuthenticatedRequest('/product', {
			method: 'POST',
			body: JSON.stringify(productData),
		});
	}

	async updateProduct(id: string, productData: any): Promise<any | null> {
		try {
			return await makeAuthenticatedRequest(`/product/${id}`, {
				method: 'PUT',
				body: JSON.stringify(productData),
			});
		} catch (error) {
			if (error instanceof Error && error.message.includes('404')) {
				return null;
			}
			throw error;
		}
	}

	async deleteProduct(id: string): Promise<boolean> {
		try {
			await makeAuthenticatedRequest(`/product/${id}`, {
				method: 'DELETE',
			});
			return true;
		} catch (error) {
			if (error instanceof Error && error.message.includes('404')) {
				return false;
			}
			throw error;
		}
	}

	// Order endpoints
	async createOrder(items: any[], shippingDetails: any): Promise<any> {
		return makeAuthenticatedRequest('/order', {
			method: 'POST',
			body: JSON.stringify({
				items,
				shippingDetails,
			}),
		});
	}

	async getOrders(): Promise<any[]> {
		const response = await makeAuthenticatedRequest('/order');
		return response.orders || [];
	}

	async getUserOrders(): Promise<any[]> {
		const response = await makeAuthenticatedRequest(`/order/me`);
		return response.orders || [];
	}

	async getOrder(id: string): Promise<any | null> {
		try {
			return await makeAuthenticatedRequest(`/orders/${id}`);
		} catch (error) {
			if (error instanceof Error && error.message.includes('404')) {
				return null;
			}
			throw error;
		}
	}

	async updateOrderStatus(
		orderId: string,
		status: string,
	): Promise<any | null> {
		try {
			const isDelete = status === OrderStatus.CANCELLED;
			if (isDelete) {
				return await makeAuthenticatedRequest(`/order/${orderId}`, {
					method: 'DELETE',
				});
			} else {
				return await makeAuthenticatedRequest(`/order/${orderId}`, {
					method: 'PUT',
					body: JSON.stringify({ status }),
				});
			}
		} catch (error) {
			if (error instanceof Error && error.message.includes('404')) {
				return null;
			}
			throw error;
		}
	}

	// User endpoints (admin only)
	async getUsers(): Promise<any[]> {
		const response = await makeAuthenticatedRequest('/user');
		const users = response.users.map((user: any) => ({
			...user,
			role: user.roles[0],
		}));
		return users || [];
	}
}

export const api = new API();
