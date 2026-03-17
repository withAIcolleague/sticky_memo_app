import Link from "next/link"
import Image from "next/image"
import { LoginForm } from "@/components/login-form"

export default function LoginPage() {
  return (
    <main className="relative flex min-h-screen items-center justify-center bg-background p-4">
      {/* Logo button */}
      <Link 
        href="/" 
        className="absolute left-4 top-4 flex items-center gap-2 rounded-lg p-2 transition-colors hover:bg-muted"
      >
        <Image 
          src="/logo.jpg" 
          alt="Sticky Memo Logo" 
          width={40} 
          height={40} 
          className="rounded-md"
        />
        <span className="text-lg font-semibold text-foreground">Sticky Memo</span>
      </Link>
      
      <LoginForm />
    </main>
  )
}
