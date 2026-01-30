import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { FileText, MessageSquare, Briefcase, Settings } from 'lucide-react';

const MainLayout = () => {
    const navItems = [
        { name: 'Documents', path: '/documents', icon: <FileText size={20} /> },
        { name: 'Chat', path: '/chat', icon: <MessageSquare size={20} /> },
        { name: 'Construct', path: '/construct', icon: <Briefcase size={20} /> },
    ];

    return (
        <div className="flex h-screen bg-gray-50 text-gray-900">
            {/* Sidebar */}
            <aside className="w-64 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-6 border-b border-gray-100">
                    <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-indigo-600">
                        Chiteki
                    </h1>
                    <p className="text-xs text-gray-400 mt-1">Universal Edu-Framework</p>
                </div>

                <nav className="flex-1 p-4 space-y-2">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${isActive
                                    ? 'bg-blue-50 text-blue-600 shadow-sm'
                                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                                }`
                            }
                        >
                            {item.icon}
                            <span className="font-medium">{item.name}</span>
                        </NavLink>
                    ))}
                </nav>

                <div className="p-4 border-t border-gray-100">
                    <button className="flex items-center gap-3 px-4 py-3 text-gray-500 hover:bg-gray-100 rounded-lg w-full transition-colors">
                        <Settings size={20} />
                        <span className="font-medium">Settings</span>
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 overflow-auto relative">
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
