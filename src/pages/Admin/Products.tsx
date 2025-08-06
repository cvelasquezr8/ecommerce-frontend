import React, { useState, useEffect } from 'react';
import Swal from 'sweetalert2';
import { Plus, Edit, Trash2 } from 'lucide-react';
import { Product, CreateProductData } from '../../types';
import { api } from '../../services/api';
import DataTable from '../../components/UI/DataTable';
import Modal from '../../components/UI/Modal';
import Input from '../../components/UI/Input';
import Button from '../../components/UI/Button';

const AdminProducts: React.FC = () => {
	const [products, setProducts] = useState<Product[]>([]);
	const [categories, setCategories] = useState<string[]>([]);
	const [loading, setLoading] = useState(true);
	const [showModal, setShowModal] = useState(false);
	const [editingProduct, setEditingProduct] = useState<Product | null>(null);
	const [formData, setFormData] = useState<CreateProductData>({
		name: '',
		description: '',
		price: 0,
		category: '',
		stock: 0,
		tax: 0,
		imageUrl: '',
	});

	useEffect(() => {
		loadProducts();
	}, []);

	const loadProducts = async () => {
		try {
			const data = await api.getProducts();
			setProducts(data);

			// Extract unique categories for dropdown
			const uniqueCategories = [...new Set(data.map((p) => p.category))];
			setCategories(uniqueCategories);
		} catch (error) {
			console.error('Failed to load products:', error);
		} finally {
			setLoading(false);
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			if (editingProduct) {
				await api
					.updateProduct(editingProduct.id, formData)
					.then(() => {
						Swal.fire({
							title: 'Success',
							text: 'Product updated successfully',
							icon: 'success',
							timer: 2000,
							showConfirmButton: false,
						});
					})
					.catch((error) => {
						Swal.fire({
							title: 'Error',
							text:
								error instanceof Error
									? error.message
									: 'Failed to update product',
							icon: 'error',
						});
						console.error('Failed to update product:', error);
					});
			} else {
				await api
					.createProduct(formData)
					.then(() => {
						Swal.fire({
							title: 'Success',
							text: 'Product created successfully',
							icon: 'success',
							timer: 2000,
							showConfirmButton: false,
						});
					})
					.catch((error) => {
						Swal.fire({
							title: 'Error',
							text:
								error instanceof Error
									? error.message
									: 'Failed to create product',
							icon: 'error',
						});
						console.error('Failed to create product:', error);
					});
			}
			await loadProducts();
			handleCloseModal();
		} catch (error) {
			console.error('Failed to save product:', error);
		}
	};

	const handleEdit = (product: Product) => {
		setEditingProduct(product);
		setFormData({
			name: product.name,
			description: product.description,
			price: product.price,
			category: product.category,
			stock: product.stock,
			tax: product.tax,
			imageUrl: product.imageUrl,
		});
		setShowModal(true);
	};

	const handleDelete = async (productId: string) => {
		const { isConfirmed } = await Swal.fire({
			title: 'Are you sure?',
			text: 'This action will permanently delete the product.',
			icon: 'warning',
			showCancelButton: true,
			confirmButtonColor: '#d33',
			cancelButtonColor: '#3085d6',
			confirmButtonText: 'Yes, delete it!',
		});

		if (isConfirmed) {
			try {
				await api.deleteProduct(productId);
				await loadProducts();

				Swal.fire({
					title: 'Deleted!',
					text: 'The product has been deleted.',
					icon: 'success',
					timer: 2000,
					showConfirmButton: false,
				});
			} catch (error) {
				Swal.fire({
					title: 'Error',
					text:
						error instanceof Error
							? error.message
							: 'Failed to delete product',
					icon: 'error',
				});
				console.error('Failed to delete product:', error);
			}
		}
	};

	const handleCloseModal = () => {
		setShowModal(false);
		setEditingProduct(null);
		setFormData({
			name: '',
			description: '',
			price: 0,
			category: '',
			stock: 0,
			tax: 0,
			imageUrl: '',
		});
	};

	const handleChange = (
		e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
	) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]:
				name === 'price' || name === 'stock' || name === 'tax'
					? parseFloat(value) || 0
					: value,
		}));
	};

	const handleSelectChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({
			...prev,
			[name]: value,
		}));
	};

	const columns = [
		{
			key: 'imageUrl',
			label: 'Image',
			render: (value: string) => (
				<img
					src={value}
					alt=""
					className="w-12 h-12 object-cover rounded"
				/>
			),
			sortable: false,
		},
		{ key: 'name', label: 'Name' },
		{ key: 'category', label: 'Category' },
		{
			key: 'price',
			label: 'Price',
			render: (value: number) => `$${value}`,
		},
		{ key: 'stock', label: 'Stock' },
		{ key: 'tax', label: 'Tax', render: (value: number) => `${value}%` },
		{
			key: 'actions',
			label: 'Actions',
			render: (_: any, product: Product) => (
				<div className="flex space-x-2">
					<button
						onClick={() => handleEdit(product)}
						className="p-1 text-blue-600 hover:text-blue-800"
					>
						<Edit className="h-4 w-4" />
					</button>
					<button
						onClick={() => handleDelete(product.id)}
						className="p-1 text-red-600 hover:text-red-800"
					>
						<Trash2 className="h-4 w-4" />
					</button>
				</div>
			),
			sortable: false,
		},
	];

	if (loading) {
		return <div className="flex justify-center py-8">Loading...</div>;
	}

	return (
		<div className="space-y-6">
			<div className="flex items-center justify-between">
				<h1 className="text-2xl font-bold text-gray-900">Products</h1>
				<Button onClick={() => setShowModal(true)} icon={Plus}>
					Add Product
				</Button>
			</div>

			<DataTable
				data={products}
				columns={columns}
				searchable={true}
				pagination={true}
				itemsPerPage={10}
			/>

			<Modal
				isOpen={showModal}
				onClose={handleCloseModal}
				title={editingProduct ? 'Edit Product' : 'Add Product'}
				maxWidth="lg"
			>
				<form onSubmit={handleSubmit} className="space-y-4">
					<Input
						label="Name"
						name="name"
						value={formData.name}
						onChange={handleChange}
						required
					/>
					<div>
						<label className="block text-sm font-medium text-gray-700 mb-1">
							Description
						</label>
						<textarea
							name="description"
							value={formData.description}
							onChange={handleChange}
							rows={3}
							className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
							required
						/>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<Input
							label="Price"
							name="price"
							type="number"
							step="0.01"
							min="0"
							value={formData.price}
							onChange={handleChange}
							required
						/>
						<div className="space-y-1">
							<label className="block text-sm font-medium text-gray-700">
								Category *
							</label>
							<select
								name="category"
								value={formData.category}
								onChange={handleSelectChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
								required
							>
								<option value="">Select a category</option>
								{categories.map((category) => (
									<option key={category} value={category}>
										{category}
									</option>
								))}
							</select>
						</div>
					</div>
					<div className="grid grid-cols-2 gap-4">
						<Input
							label="Stock"
							name="stock"
							type="number"
							min="0"
							value={formData.stock}
							onChange={handleChange}
							required
						/>
						<Input
							label="Tax Rate"
							name="tax"
							type="number"
							min="1"
							max="100"
							value={formData.tax}
							onChange={handleChange}
							required
						/>
					</div>
					<Input
						label="Image URL"
						name="imageUrl"
						type="url"
						value={formData.imageUrl}
						onChange={handleChange}
						required
					/>

					<div className="flex space-x-4 pt-4">
						<Button type="submit" className="flex-1">
							{editingProduct ? 'Update' : 'Create'} Product
						</Button>
						<Button
							type="button"
							variant="secondary"
							onClick={handleCloseModal}
							className="flex-1"
						>
							Cancel
						</Button>
					</div>
				</form>
			</Modal>
		</div>
	);
};

export default AdminProducts;
