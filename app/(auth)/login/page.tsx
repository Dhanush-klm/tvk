import { SignIn } from '@clerk/nextjs'

export default function LoginPage() {
  return (
    <div className="flex flex-col items-center gap-6">
      <div className="text-center">
        <div className="inline-block bg-[#B71C1C] text-white text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide mb-3">
          Staff Access Only
        </div>
        <h1 className="text-2xl font-bold text-gray-800">TVK Makkal Sevai</h1>
        <p className="text-sm text-gray-500 mt-1">Sign in to access the staff portal</p>
      </div>
      <SignIn routing="hash" fallbackRedirectUrl="/portal/dashboard" />
    </div>
  )
}
