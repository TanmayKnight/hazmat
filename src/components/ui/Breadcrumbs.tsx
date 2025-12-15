
import Link from 'next/link'
import { ChevronRight, Home } from 'lucide-react'

export interface BreadcrumbItem {
    label: string
    href?: string
}

interface BreadcrumbsProps {
    items: BreadcrumbItem[]
}

export function Breadcrumbs({ items }: BreadcrumbsProps) {
    return (
        <nav className="flex items-center text-sm text-gray-500 mb-6">
            <Link href="/dashboard" className="hover:text-gray-900 transition-colors">
                <Home className="w-4 h-4" />
            </Link>

            {items.map((item, index) => (
                <div key={index} className="flex items-center">
                    <ChevronRight className="w-4 h-4 mx-2 text-gray-400" />
                    {item.href ? (
                        <Link href={item.href} className="hover:text-gray-900 transition-colors font-medium">
                            {item.label}
                        </Link>
                    ) : (
                        <span className="text-gray-900 font-semibold cursor-default">
                            {item.label}
                        </span>
                    )}
                </div>
            ))}
        </nav>
    )
}
