import Link from 'next/link'
import { FileText, Home, LogOut, Settings, User } from 'lucide-react'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const supabase = await createClient()

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect('/login')
    }

    return (
        <div className="flex h-screen bg-gray-50/50">
            {/* Professional Sidebar */}
            <aside className="w-72 bg-white border-r border-gray-200 hidden md:flex flex-col flex-shrink-0 z-20">
                {/* Logo Area */}
                <div className="h-16 flex items-center px-6 border-b border-gray-100">
                    <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-sm">
                            <FileText className="w-5 h-5 text-white" />
                        </div>
                        <span className="text-lg font-bold text-gray-900 tracking-tight">HazMat Reports</span>
                    </div>
                </div>

                {/* Navigation */}
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    <div className="pt-2 pb-2">
                        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Platform</p>
                        <Link href="/dashboard" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50 group transition-colors">
                            <Home className="w-4 h-4 mr-3 text-gray-400 group-hover:text-blue-600" />
                            Projects
                        </Link>
                        {/* Placeholder for future links */}
                        <div className="flex items-center px-3 py-2 text-sm font-medium text-gray-400 cursor-not-allowed opacity-60">
                            <div className="w-4 h-4 mr-3 border-2 border-gray-300 border-dashed rounded-full"></div>
                            Team (Coming Soon)
                        </div>
                    </div>

                    <div className="pt-4">
                        <p className="px-3 text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Configuration</p>
                        <Link href="/dashboard/settings" className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 rounded-md hover:bg-gray-50 group transition-colors">
                            <Settings className="w-4 h-4 mr-3 text-gray-400 group-hover:text-blue-600" />
                            Inspector Settings
                        </Link>
                    </div>
                </nav>

                {/* User Profile Section (Bottom) */}
                <div className="p-4 border-t border-gray-100 bg-gray-50/30">
                    <div className="flex items-center gap-3 w-full">
                        <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center border border-blue-200">
                            <User className="w-5 h-5 text-blue-700" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900 truncate">
                                {user.email?.split('@')[0] || 'User'}
                            </p>
                            <p className="text-xs text-gray-500 truncate">{user.email}</p>
                        </div>
                        <form action="/auth/signout" method="post">
                            <button className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="Sign Out">
                                <LogOut className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>
            </aside>

            {/* Main Content Area - Scrollable Shell */}
            <main className="flex-1 flex flex-col min-w-0 overflow-hidden bg-gray-50/50">
                {/* Top Mobile Bar (Visible only on mobile) */}
                <div className="md:hidden h-16 bg-white border-b border-gray-200 flex items-center px-4 justify-between shrink-0">
                    <span className="font-bold text-gray-900">HazMat Reports</span>
                    {/* Mobile menu trigger would go here */}
                </div>

                <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 md:p-8 relative scroll-smooth">
                    <div className="max-w-6xl mx-auto space-y-6">
                        {children}
                    </div>
                </div>
            </main>
        </div>
    )
}
