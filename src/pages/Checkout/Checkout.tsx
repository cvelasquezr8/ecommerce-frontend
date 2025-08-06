import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../contexts/CartContext';
import { api } from '../../services/api';
import Input from '../../components/UI/Input';
import Button from '../../components/UI/Button';
import Swal from 'sweetalert2';

const Checkout: React.FC = () => {
	const [isProcessing, setIsProcessing] = useState(false);
	const [billingInfo, setBillingInfo] = useState({
		firstName: '',
		lastName: '',
		email: '',
		address: '',
		city: '',
		state: '',
		country: '',
		zipCode: '',
	});

	const { items, getSubtotal, getTax, getTotal, clearCart } = useCart();
	const navigate = useNavigate();

	const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
		setBillingInfo((prev) => ({
			...prev,
			[e.target.name]: e.target.value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		setIsProcessing(true);

		try {
			const itemsData = items.map((item) => ({
				productID: item.product.id,
				quantity: item.quantity,
			}));

			const shippingDetails = {
				firstName: billingInfo.firstName,
				lastName: billingInfo.lastName,
				email: billingInfo.email,
				address: billingInfo.address,
				city: billingInfo.city,
				state: billingInfo.state,
				country: billingInfo.country,
				zipCode: billingInfo.zipCode,
			};

			await api
				.createOrder(itemsData, shippingDetails)
				.then(() => {
					Swal.fire({
						title: 'Order Placed!',
						text: 'Your order has been placed successfully.',
						icon: 'success',
						timer: 3000,
						showConfirmButton: false,
					});
				})
				.catch((error) => {
					Swal.fire({
						title: 'Error',
						text:
							error instanceof Error
								? error.message
								: 'Checkout failed. Please try again.',
						icon: 'error',
						timer: 3000,
						showConfirmButton: true,
					});
				});

			clearCart();
		} catch (error) {
			console.error('Checkout failed:', error);
		} finally {
			setIsProcessing(false);
		}
	};

	if (items.length === 0) {
		navigate('/cart');
		return null;
	}

	return (
		<div className="max-w-4xl mx-auto">
			<h1 className="text-3xl font-bold text-gray-900 mb-8">Checkout</h1>

			<div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
				<div className="space-y-6">
					<div className="bg-white rounded-lg shadow-md p-6">
						<h2 className="text-xl font-bold text-gray-900 mb-4">
							Billing Information
						</h2>
						<form onSubmit={handleSubmit} className="space-y-4">
							<div className="grid grid-cols-2 gap-4">
								<Input
									label="First Name"
									name="firstName"
									value={billingInfo.firstName}
									onChange={handleChange}
									required
								/>
								<Input
									label="Last Name"
									name="lastName"
									value={billingInfo.lastName}
									onChange={handleChange}
									required
								/>
							</div>
							<Input
								label="Email"
								type="email"
								name="email"
								value={billingInfo.email}
								onChange={handleChange}
								required
							/>
							<Input
								label="Address"
								name="address"
								value={billingInfo.address}
								onChange={handleChange}
								required
							/>
							<div className="grid grid-cols-2 gap-4">
								<Input
									label="City"
									name="city"
									value={billingInfo.city}
									onChange={handleChange}
									required
								/>
								<Input
									label="State"
									name="state"
									value={billingInfo.state}
									onChange={handleChange}
									required
								/>
							</div>
							<Input
								label="Country"
								name="country"
								value={billingInfo.country}
								onChange={handleChange}
								required
							/>
							<Input
								label="ZIP Code"
								name="zipCode"
								value={billingInfo.zipCode}
								onChange={handleChange}
								required
							/>

							<Button
								type="submit"
								className="w-full mt-4"
								isLoading={isProcessing}
								disabled={isProcessing}
							>
								{isProcessing
									? 'Processing Order...'
									: 'Place Order'}
							</Button>
						</form>
					</div>
				</div>

				<div className="bg-white rounded-lg shadow-md p-6 h-fit">
					<h2 className="text-xl font-bold text-gray-900 mb-4">
						Order Summary
					</h2>

					<div className="space-y-3 mb-6">
						{items.map((item) => (
							<div
								key={item.product.id}
								className="flex justify-between text-sm"
							>
								<span>
									{item.product.name} x {item.quantity}
								</span>
								<span>
									$
									{(
										item.product.price * item.quantity
									).toFixed(2)}
								</span>
							</div>
						))}
					</div>

					<div className="border-t pt-4 space-y-2">
						<div className="flex justify-between">
							<span className="text-gray-600">Subtotal:</span>
							<span className="font-semibold">
								${getSubtotal().toFixed(2)}
							</span>
						</div>
						<div className="flex justify-between">
							<span className="text-gray-600">Tax:</span>
							<span className="font-semibold">
								${getTax().toFixed(2)}
							</span>
						</div>
						<div className="border-t pt-2">
							<div className="flex justify-between text-xl font-bold">
								<span>Total:</span>
								<span className="text-blue-600">
									${getTotal().toFixed(2)}
								</span>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
};

export default Checkout;
