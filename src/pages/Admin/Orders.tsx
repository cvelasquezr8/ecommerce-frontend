import React, { useState, useEffect } from 'react';
import { Edit2, Check } from 'lucide-react';
import { Order, OrderStatus } from '../../types';
import { api } from '../../services/api';
import DataTable from '../../components/UI/DataTable';
import Modal from '../../components/UI/Modal';
import Button from '../../components/UI/Button';
import Swal from 'sweetalert2';

const AdminOrders: React.FC = () => {
	const [orders, setOrders] = useState<Order[]>([]);
	const [loading, setLoading] = useState(true);
	const [showStatusModal, setShowStatusModal] = useState(false);
	const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
	const [updatingStatus, setUpdatingStatus] = useState(false);

	useEffect(() => {
		loadOrders();
	}, []);

	const loadOrders = async () => {
		try {
			const data = await api.getOrders();
			setOrders(data);
		} catch (error) {
			console.error('Failed to load orders:', error);
		} finally {
			setLoading(false);
		}
	};

	const getStatusBadge = (status: string) => {
		const colors = {
			[OrderStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
			[OrderStatus.SHIPPED]: 'bg-purple-100 text-purple-800',
			[OrderStatus.DELIVERED]: 'bg-green-100 text-green-800',
			[OrderStatus.CANCELLED]: 'bg-red-100 text-red-800',
		};

		return (
			<span
				className={`px-2 py-1 rounded-full text-xs font-medium ${
					colors[status as OrderStatus]
				}`}
			>
				{status.charAt(0).toUpperCase() + status.slice(1)}
			</span>
		);
	};

	const handleStatusChange = async (
		orderId: string,
		newStatus: OrderStatus,
	) => {
		setUpdatingStatus(true);
		try {
			await api
				.updateOrderStatus(orderId, newStatus)
				.then(() => {
					Swal.fire({
						title: 'Success',
						text: 'Order status updated successfully',
						icon: 'success',
						timer: 2000,
						showConfirmButton: false,
					});
				})
				.catch((error) => {
					Swal.fire({
						title: 'Error',
						text: error.message || 'Failed to update order status',
						icon: 'error',
						timer: 3000,
						showConfirmButton: true,
					});
				});

			await loadOrders();
			setShowStatusModal(false);
			setSelectedOrder(null);
		} catch (error) {
			console.error('Failed to update order status:', error);
		} finally {
			setUpdatingStatus(false);
		}
	};

	const handleOpenStatusModal = (order: Order) => {
		setSelectedOrder(order);
		setShowStatusModal(true);
	};

	const handleCloseStatusModal = () => {
		setShowStatusModal(false);
		setSelectedOrder(null);
	};

	const getStatusIcon = (status: OrderStatus) => {
		switch (status) {
			case OrderStatus.PENDING:
				return '⏳';
			case OrderStatus.SHIPPED:
				return '🚚';
			case OrderStatus.DELIVERED:
				return '✅';
			case OrderStatus.CANCELLED:
				return '❌';
			default:
				return '📦';
		}
	};

	const getStatusDescription = (status: OrderStatus) => {
		switch (status) {
			case OrderStatus.PENDING:
				return 'Order is being processed';
			case OrderStatus.SHIPPED:
				return 'Order has been shipped';
			case OrderStatus.DELIVERED:
				return 'Order has been delivered';
			case OrderStatus.CANCELLED:
				return 'Order has been cancelled';
			default:
				return '';
		}
	};

	const columns = [
		{ key: 'id', label: 'Order ID' },
		{ key: 'createdBy', label: 'User ID' },
		{
			key: 'items',
			label: 'Items',
			render: (items: any[]) =>
				`${items.reduce(
					(total, item) => total + item.quantity,
					0,
				)} items`,
		},
		{
			key: 'total',
			label: 'Total',
			render: (value: number) => `$${value.toFixed(2)}`,
		},
		{
			key: 'status',
			label: 'Status',
			render: (status: OrderStatus, order: Order) => (
				<div className="flex items-center space-x-2">
					{getStatusBadge(status)}
					<button
						onClick={() => handleOpenStatusModal(order)}
						className="p-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded transition-colors"
						title="Update status"
					>
						<Edit2 className="h-4 w-4" />
					</button>
				</div>
			),
		},
		{
			key: 'createdAt',
			label: 'Date',
			render: (date: string) => new Date(date).toLocaleDateString(),
		},
	];

	if (loading) {
		return <div className="flex justify-center py-8">Loading...</div>;
	}

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold text-gray-900">Orders</h1>

			<DataTable
				data={orders}
				columns={columns}
				searchable={true}
				pagination={true}
				itemsPerPage={10}
			/>

			{/* Status Update Modal */}
			<Modal
				isOpen={showStatusModal}
				onClose={handleCloseStatusModal}
				title={`Update Order #${selectedOrder?.id} Status`}
				maxWidth="md"
			>
				{selectedOrder && (
					<div className="space-y-6">
						<div className="text-center">
							<p className="text-gray-600 mb-4">
								Current Status:{' '}
								{getStatusBadge(selectedOrder.status)}
							</p>
							<p className="text-sm text-gray-500">
								Select a new status for this order
							</p>
						</div>

						<div className="grid grid-cols-1 gap-3">
							{Object.values(OrderStatus).map((status) => (
								<button
									key={status}
									onClick={() =>
										handleStatusChange(
											selectedOrder.id,
											status,
										)
									}
									disabled={
										updatingStatus ||
										selectedOrder.status === status
									}
									className={`flex items-center space-x-4 p-4 rounded-lg border-2 transition-all ${
										selectedOrder.status === status
											? 'border-gray-300 bg-gray-50 cursor-not-allowed opacity-60'
											: 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
									}`}
								>
									<div className="text-2xl">
										{getStatusIcon(status)}
									</div>
									<div className="flex-1 text-left">
										<div className="font-semibold text-gray-900 capitalize">
											{status}
										</div>
										<div className="text-sm text-gray-600">
											{getStatusDescription(status)}
										</div>
									</div>
									{selectedOrder.status === status && (
										<Check className="h-5 w-5 text-green-600" />
									)}
								</button>
							))}
						</div>

						<div className="flex justify-end space-x-3 pt-4 border-t">
							<Button
								variant="secondary"
								onClick={handleCloseStatusModal}
								disabled={updatingStatus}
							>
								Cancel
							</Button>
						</div>
					</div>
				)}
			</Modal>
		</div>
	);
};

export default AdminOrders;
