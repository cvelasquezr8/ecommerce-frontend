export interface User {
	id: string;
	email: string;
	firstName: string;
	lastName: string;
	role: 'user' | 'admin';
	createdAt: string;
}

export interface Product {
	id: string;
	name: string;
	description: string;
	imageUrl: string;
	category: string;
	price: number;
	stock: number;
	tax: number;
}

export interface OrderProduct {
	productID: string;
	name: string;
	description: string;
	imageUrl: string;
	quantity: number;
	priceAtPurchase: number;
	taxAtPurchase: number;
}

export interface ShippingDetails {
	firstName: string;
	lastName: string;
	email: string;
	address: string;
	city: string;
	state: string;
	country: string;
	zipCode: string;
}

export interface CartItem {
	product: Product;
	quantity: number;
}

export interface Order {
	id: string;
	shippingDetails: ShippingDetails;
	items: CartItem[];
	subtotal: number;
	taxTotal: number;
	shippingFee: number;
	total: number;
	status: OrderStatus;
	createdAt: string;
	createdBy: string;
}

interface ItemPurchase {
	id: string;
	name: string;
	imageUrl: string;
	quantity: number;
	price: number;
}

export interface OrderPurchase {
	id: string;
	shippingDetails: ShippingDetails;
	items: ItemPurchase[];
	subtotal: number;
	taxTotal: number;
	shippingFee: number;
	total: number;
	status: OrderStatus;
	createdAt: string;
	createdBy: string;
}

export enum OrderStatus {
	PENDING = 'pending',
	SHIPPED = 'shipped',
	DELIVERED = 'delivered',
	CANCELLED = 'cancelled',
}

export interface AuthContextType {
	user: User | null;
	token: string | null;
	login: (email: string, password: string) => Promise<boolean>;
	register: (userData: RegisterData) => Promise<boolean>;
	logout: () => void;
	isLoading: boolean;
}

export interface CartContextType {
	items: CartItem[];
	addToCart: (product: Product, quantity?: number) => void;
	updateQuantity: (productId: string, quantity: number) => void;
	removeFromCart: (productId: string) => void;
	clearCart: () => void;
	getTotalItems: () => number;
	getSubtotal: () => number;
	getTax: () => number;
	getTotal: () => number;
}

export interface RegisterData {
	email: string;
	password: string;
	firstName: string;
	lastName: string;
}

export interface CreateProductData {
	name: string;
	description: string;
	price: number;
	category: string;
	stock: number;
	tax: number;
	imageUrl: string;
}
