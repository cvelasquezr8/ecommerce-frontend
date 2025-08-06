import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { Package, ShoppingCart, Users } from 'lucide-react';

const AdminLayout: React.FC = () => {
  const navigation = [
    { name: 'Products', href: '/admin', icon: Package, end: true },
    { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
    { name: 'Users', href: '/admin/users', icon: Users },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
      <div className="md:col-span-1">
        <div className="bg-white rounded-lg shadow-md p-4">
          <h2 className="text-xl font-bold text-gray-900 mb-4">Admin Panel</h2>
          <nav className="space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.href}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors ${
                    isActive
                      ? 'bg-blue-100 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`
                }
              >
                <item.icon className="h-5 w-5" />
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </div>
      
      <div className="md:col-span-3">
        <Outlet />
      </div>
    </div>
  );
};

export default AdminLayout;