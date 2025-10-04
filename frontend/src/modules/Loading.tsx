export function Loading() {
    return (<>
        <div className="flex items-center justify-center h-24">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-500"></div>
            <span className="ml-4 text-gray-700 font-medium">Loading...</span>
        </div>
        </>)
}