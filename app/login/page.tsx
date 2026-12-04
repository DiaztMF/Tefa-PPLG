"use client"

import { useState, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { authClient } from "@/lib/auth-client"
import { Logo } from "@/components/logo"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Loader2, AlertCircle, Eye, EyeOff } from "lucide-react"

type LoginRole = "admin" | "student" | "client"

const ROLE_CONFIG: Record<
  LoginRole,
  {
    label: string
    subtitle: string
    title: string
    description: string
    placeholder: string
  }
> = {
  admin: {
    label: "Admin",
    subtitle: "Admin CMS Portal",
    title: "Masuk sebagai Admin",
    description:
      "Kelola portofolio siswa, inbound brief klien, dan berita TeFa PPLG.",
    placeholder: "admin@tefa.smkn2surakarta.sch.id",
  },
  student: {
    label: "Student",
    subtitle: "Student Workspace",
    title: "Masuk sebagai Student",
    description:
      "Kelola profil talenta dan ajukan proyek karya ke showcase TeFa PPLG.",
    placeholder: "aizat.fahim atau email@smkn2surakarta.sch.id",
  },
  client: {
    label: "Client",
    subtitle: "Client Portal",
    title: "Masuk sebagai Client",
    description:
      "Pantau progres brief dan proyek perangkat lunak Anda bersama TeFa PPLG.",
    placeholder: "nama@perusahaan.com",
  },
}

function resolveInitialRole(
  roleParam: string | null,
  callbackUrl: string
): LoginRole {
  if (roleParam === "student" || roleParam === "siswa") return "student"
  if (roleParam === "client" || roleParam === "klien") return "client"
  if (roleParam === "admin") return "admin"
  return callbackUrl.startsWith("/admin") ? "admin" : "student"
}

function LoginForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const callbackUrl = searchParams.get("callbackUrl") || "/admin"
  const [selectedRole, setSelectedRole] = useState<LoginRole>(() =>
    resolveInitialRole(searchParams.get("role"), callbackUrl)
  )
  const activeRole = ROLE_CONFIG[selectedRole]

  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isRegisterMode, setIsRegisterMode] = useState(false)
  const [showPassword, setShowPassword] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)

  const registerActive = selectedRole === "client" && isRegisterMode

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMessage("")
    setIsLoading(true)

    try {
      if (registerActive) {
        const regRes = await fetch("/api/client/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: name.trim(),
            email: email.trim(),
            password,
          }),
        })
        const regData = await regRes.json()
        if (!regRes.ok || !regData.success) {
          setErrorMessage(
            regData.error || "Gagal mendaftarkan akun client."
          )
          return
        }

        const { error: signInError } = await authClient.signIn.email({
          email: email.trim(),
          password,
        })
        if (signInError) {
          setErrorMessage(
            signInError.message || "Akun dibuat, silakan masuk manual."
          )
          setIsRegisterMode(false)
          return
        }

        router.push("/client")
        router.refresh()
        return
      }

      const trimmedIdentifier = email.trim()
      const useUsername =
        selectedRole === "student" && !trimmedIdentifier.includes("@")

      const { data, error } = useUsername
        ? await authClient.signIn.username({
            username: trimmedIdentifier,
            password,
          })
        : await authClient.signIn.email({
            email: trimmedIdentifier,
            password,
          })

      if (error) {
        setErrorMessage(
          error.message || "Username/email atau kata sandi tidak valid."
        )
        return
      }

      const signedInUser = data?.user as { role?: unknown } | undefined
      const signedInRole =
        typeof signedInUser?.role === "string" ? signedInUser.role : ""

      if (signedInRole === "siswa" || signedInRole === "student") {
        router.push("/student")
      } else if (signedInRole === "klien" || signedInRole === "client") {
        router.push("/client")
      } else {
        router.push(callbackUrl)
      }
      router.refresh()
    } catch {
      setErrorMessage(
        "Gagal menghubungi server autentikasi. Pastikan database sudah terhubung."
      )
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="bg-subtle-grid flex min-h-screen flex-col items-center justify-center bg-background p-4 text-foreground outline-none"
    >
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <Logo href="/" size={44} showText subtitle={activeRole.subtitle} />
          <div className="space-y-1">
            <h1 className="font-heading text-2xl font-bold text-foreground">
              {activeRole.title}
            </h1>
            <p className="text-xs text-muted-foreground sm:text-sm sm:whitespace-nowrap">
              {activeRole.description}
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-5 rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8"
        >
          <Tabs
            value={selectedRole}
            onValueChange={(value) => {
              setSelectedRole(value as LoginRole)
              if (value !== "client") setIsRegisterMode(false)
            }}
          >
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="admin">Admin</TabsTrigger>
              <TabsTrigger value="student">Student</TabsTrigger>
              <TabsTrigger value="client">Client</TabsTrigger>
            </TabsList>
          </Tabs>

          {registerActive && (
            <div className="space-y-2">
              <Label htmlFor="name" className="text-xs font-medium">
                Nama Lengkap / Instansi
              </Label>
              <Input
                id="name"
                type="text"
                required
                placeholder="Contoh: Budi Santoso"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-xs font-medium">
              {selectedRole === "student" && !registerActive
                ? "Username atau Email"
                : "Email"}
            </Label>
            <Input
              id="email"
              type={
                selectedRole === "student" && !registerActive ? "text" : "email"
              }
              required
              autoComplete={
                selectedRole === "student" && !registerActive
                  ? "username"
                  : "email"
              }
              placeholder={activeRole.placeholder}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-medium">
              Kata Sandi
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                required
                autoComplete="current-password"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={
                  showPassword ? "Sembunyikan kata sandi" : "Lihat kata sandi"
                }
                className="absolute inset-y-0 right-0 flex items-center px-3 text-muted-foreground hover:text-foreground"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            {isLoading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Memverifikasi...
              </>
            ) : registerActive ? (
              "Daftar Akun Client"
            ) : (
              "Masuk ke Dashboard"
            )}
          </Button>

          {selectedRole === "client" && (
            <p className="text-center text-xs text-muted-foreground">
              {isRegisterMode ? "Sudah punya akun client?" : "Belum punya akun client?"}{" "}
              <button
                type="button"
                onClick={() => {
                  setIsRegisterMode((prev) => !prev)
                  setErrorMessage("")
                }}
                className="font-medium text-primary hover:underline"
              >
                {isRegisterMode ? "Masuk di sini" : "Daftar sekarang"}
              </button>
            </p>
          )}
        </form>

        {errorMessage && (
          <Alert
            variant="destructive"
            role="alert"
            className="border-destructive bg-destructive/10 text-destructive"
          >
            <AlertCircle className="h-4 w-4 text-destructive" />
            <AlertDescription className="text-xs font-medium text-destructive">
              {errorMessage}
            </AlertDescription>
          </Alert>
        )}

        <div className="text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Kembali ke Portal Publik
          </Link>
        </div>
      </div>
    </main>
  )
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
          Memuat halaman login...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  )
}
