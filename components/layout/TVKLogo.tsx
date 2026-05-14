export function TVKLogo({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }
  return (
    <div className="flex items-center gap-2">
      <span className={`${sizes[size]} font-bold text-[#FFD700]`}>TVK</span>
      <span className={`${sizes[size] === 'text-4xl' ? 'text-xl' : 'text-sm'} text-white font-medium leading-tight`}>
        Makkal Sevai
        <span className="block text-[#FFD700] opacity-90">மக்கள் சேவை</span>
      </span>
    </div>
  )
}
