export function TVKLogo({
  size = 'md',
  variant = 'on-dark',
}: {
  size?: 'sm' | 'md' | 'lg'
  variant?: 'on-dark' | 'on-light'
}) {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl' }
  const nameColor   = variant === 'on-light' ? 'text-[#B71C1C]' : 'text-white'
  const subColor    = variant === 'on-light' ? 'text-gray-500'  : 'text-red-200'
  return (
    <div className="flex items-center gap-2">
      <span className={`${sizes[size]} font-bold text-[#FFD700]`}>TVK</span>
      <div className="flex flex-col leading-tight">
        <span className={`${sizes[size] === 'text-4xl' ? 'text-xl' : 'text-sm'} ${nameColor} font-medium`}>
          Makkal Sevai
          <span className="ml-1 text-[#FFD700] opacity-90">மக்கள் சேவை</span>
        </span>
        <span className={`text-xs ${subColor} font-normal`}>Maduravoyal Constituency</span>
      </div>
    </div>
  )
}
