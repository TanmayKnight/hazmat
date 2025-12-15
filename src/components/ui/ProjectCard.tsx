import Link from "next/link"
import { Calendar, MapPin, ChevronRight, LayoutDashboard, Box } from "lucide-react"
import { Database } from "@/types/database.types"
import { Badge } from "./Badge"

type Project = Database['public']['Tables']['projects']['Row']

interface ProjectCardProps {
    project: Project
    stats?: {
        rooms: number
        items: number
    }
}

export function ProjectCard({ project, stats }: ProjectCardProps) {
    const statusVariant =
        project.status === 'completed' ? 'success' :
            project.status === 'sent_to_lab' ? 'warning' :
                'neutral';

    const statusLabel = project.status.replace('_', ' ');

    return (
        <Link
            href={`/dashboard/inspection/${project.id}`}
            className="group block bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-200 overflow-hidden flex flex-col h-full"
        >
            {/* Image Area */}
            <div className="relative h-40 w-full bg-gray-100 border-b border-gray-100 flex items-center justify-center overflow-hidden">
                {project.cover_image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                        src={project.cover_image_url}
                        alt={project.name}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                ) : (
                    <div className="flex flex-col items-center justify-center text-gray-300">
                        <LayoutDashboard className="w-10 h-10 mb-2 opacity-50" />
                        <span className="text-xs font-semibold uppercase tracking-wider">No Cover Image</span>
                    </div>
                )}

                {/* Status Badge Overlay */}
                <div className="absolute top-3 right-3">
                    <Badge variant={statusVariant} className="shadow-sm backdrop-blur-md bg-white/90 capitalize border border-black/5">
                        {statusLabel}
                    </Badge>
                </div>
            </div>

            {/* Content Area */}
            <div className="p-5 flex-1 flex flex-col">
                <div className="flex-1">
                    <h3 className="text-base font-bold text-gray-900 leading-snug mb-1 group-hover:text-blue-600 transition-colors">
                        {project.name}
                    </h3>

                    <div className="flex items-center text-xs text-gray-500 mb-4">
                        <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                        <span className="line-clamp-1">{project.address || "No address provided"}</span>
                    </div>

                    {/* Stats Grid */}
                    {stats && (
                        <div className="grid grid-cols-2 gap-2 mt-4 pt-4 border-t border-gray-50">
                            <div className="flex items-center text-gray-600">
                                <LayoutDashboard className="w-3.5 h-3.5 mr-2 text-gray-400" />
                                <span className="text-sm font-medium">{stats.rooms}</span>
                                <span className="text-xs text-gray-400 ml-1">Rooms</span>
                            </div>
                            <div className="flex items-center text-gray-600">
                                <Box className="w-3.5 h-3.5 mr-2 text-gray-400" />
                                <span className="text-sm font-medium">{stats.items}</span>
                                <span className="text-xs text-gray-400 ml-1">Items</span>
                            </div>
                        </div>
                    )}
                </div>

                <div className="mt-4 pt-3 flex items-center justify-between text-xs text-gray-400 border-t border-gray-100">
                    <span className="flex items-center">
                        <Calendar className="w-3 h-3 mr-1" />
                        {new Date(project.created_at).toLocaleDateString()}
                    </span>
                    <span className="flex items-center text-blue-600 font-medium opacity-0 group-hover:opacity-100 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-200">
                        Open Project <ChevronRight className="w-3 h-3 ml-1" />
                    </span>
                </div>
            </div>
        </Link>
    )
}
