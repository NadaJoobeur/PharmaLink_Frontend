import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router";
import { Eye, EyeOff, Mail, Lock, ArrowLeft, Shield } from "lucide-react";
import { useAppContext } from "../context/app-context";

export function LoginPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoading, setIsLoading] = useState(false);

  const navigate = useNavigate();
  const { setIsAuthenticated } = useAppContext();

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!email) errs.email = "L'email est requis";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Email invalide";
    if (!password) errs.password = "Le mot de passe est requis";
    else if (password.length < 6)
      errs.password = "Le mot de passe doit contenir au moins 6 caractères";
    if (!isLogin && !name) errs.name = "Le nom est requis";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    // Simulate API call
    await new Promise((r) => setTimeout(r, 1200));
    setIsAuthenticated(true);
    setIsLoading(false);
    navigate("/home");
  };

  return (
    <div className="min-h-screen bg-white flex flex-col max-w-lg mx-auto">
      {/* Header */}
      <div className="p-4">
        <button
          onClick={() => navigate("/welcome")}
          className="p-2 -ml-2 text-[#374151] hover:bg-[#F3F4F6] rounded-xl transition-colors"
        >
          <ArrowLeft size={22} />
        </button>
      </div>

      <div className="flex-1 px-6 pt-4">
        {/* Logo / Title */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-10 h-10 bg-[#0EA5A4] rounded-xl flex items-center justify-center">
              <span className="text-white text-[18px]">P</span>
            </div>
            <span className="text-[#0EA5A4] text-[20px]">PharmaLink</span>
          </div>
          <h1 className="text-[#111827] mt-6">
            {isLogin ? "Bon retour !" : "Créer un compte"}
          </h1>
          <p className="text-[#6B7280] mt-1 text-[15px]">
            {isLogin
              ? "Connectez-vous pour accéder à vos réservations"
              : "Inscrivez-vous pour commencer à réserver"}
          </p>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-5">
          {!isLogin && (
            <div>
              <label className="text-[#374151] text-[14px] mb-1.5 block">
                Nom complet
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Sarah Martin"
                  className={`w-full bg-[#F3F4F6] rounded-xl py-3.5 px-4 pr-10 outline-none transition-all ${
                    errors.name
                      ? "ring-2 ring-[#DC2626]"
                      : "focus:ring-2 focus:ring-[#0EA5A4]"
                  }`}
                />
              </div>
              {errors.name && (
                <p className="text-[#DC2626] text-[12px] mt-1">{errors.name}</p>
              )}
            </div>
          )}

          <div>
            <label className="text-[#374151] text-[14px] mb-1.5 block">
              Adresse email
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="sarah@exemple.com"
                className={`w-full bg-[#F3F4F6] rounded-xl py-3.5 pl-11 pr-4 outline-none transition-all ${
                  errors.email
                    ? "ring-2 ring-[#DC2626]"
                    : "focus:ring-2 focus:ring-[#0EA5A4]"
                }`}
              />
            </div>
            {errors.email && (
              <p className="text-[#DC2626] text-[12px] mt-1">{errors.email}</p>
            )}
          </div>

          <div>
            <label className="text-[#374151] text-[14px] mb-1.5 block">
              Mot de passe
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF]"
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={`w-full bg-[#F3F4F6] rounded-xl py-3.5 pl-11 pr-12 outline-none transition-all ${
                  errors.password
                    ? "ring-2 ring-[#DC2626]"
                    : "focus:ring-2 focus:ring-[#0EA5A4]"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9CA3AF] hover:text-[#6B7280]"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-[#DC2626] text-[12px] mt-1">{errors.password}</p>
            )}
          </div>

          {isLogin && (
            <div className="text-right">
              <button type="button" className="text-[#0EA5A4] text-[14px]">
                Mot de passe oublié ?
              </button>
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-[#0EA5A4] text-white py-4 rounded-xl flex items-center justify-center gap-2 active:bg-[#0B8C8B] hover:bg-[#0B8C8B] disabled:opacity-60 transition-all mt-4"
          >
            {isLoading ? (
              <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <span>{isLogin ? "Se connecter" : "Créer mon compte"}</span>
            )}
          </button>
        </form>

        {/* Toggle */}
        <div className="text-center mt-8">
          <span className="text-[#6B7280] text-[14px]">
            {isLogin ? "Pas encore de compte ?" : "Déjà un compte ?"}
          </span>{" "}
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setErrors({});
            }}
            className="text-[#0EA5A4] text-[14px]"
          >
            {isLogin ? "S'inscrire" : "Se connecter"}
          </button>
        </div>

        {/* Trust */}
        <div className="flex items-center justify-center gap-1.5 mt-6 text-[#9CA3AF] text-[12px]">
          <Shield size={14} />
          <span>Connexion sécurisée — Données protégées</span>
        </div>
      </div>
    </div>
  );
}