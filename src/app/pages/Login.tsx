import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate, Link } from 'react-router';
import { ArrowLeft, Loader2, Mail, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useAuth } from '../context/AuthContext';
import { isFirebaseConfigured } from '../firebase';
import { useLanguage } from '../context/LanguageContext';
import { localizedErrorMessage } from '../utils/localizedError';

export function Login() {
  const { user, signIn, signUp, signInWithGoogle, resetPassword, loading } = useAuth();
  const { t } = useLanguage();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = (location.state as { from?: string } | null)?.from ?? '/minha-conta';

  useEffect(() => {
    if (!loading && user) navigate(redirectPath, { replace: true });
  }, [loading, user, navigate, redirectPath]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    try {
      const needsEmailVerification = isRegistering
        ? await signUp(name.trim(), email.trim(), password)
        : await signIn(email.trim(), password);
      if (needsEmailVerification) {
        toast.success(t('Enviámos um link de verificação para o e-mail ADM. Confirme o endereço e entre novamente.'));
        setIsRegistering(false);
        setPassword('');
        return;
      }
      toast.success(t(isRegistering ? 'Conta criada com sucesso.' : 'Sessão iniciada.'));
      navigate(redirectPath, { replace: true });
    } catch (error) {
      toast.error(localizedErrorMessage(error, 'Não foi possível autenticar.', t));
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setSubmitting(true);
    try {
      const needsEmailVerification = await signInWithGoogle();
      if (needsEmailVerification) {
        toast.success(t('Enviámos um link de verificação para o e-mail ADM. Confirme o endereço e entre novamente.'));
        return;
      }
      navigate(redirectPath, { replace: true });
    } catch (error) {
      toast.error(localizedErrorMessage(error, 'Não foi possível entrar com Google.', t));
    } finally {
      setSubmitting(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!email.trim()) {
      toast.error(t('Introduza o seu e-mail para recuperar a palavra-passe.'));
      return;
    }
    try {
      await resetPassword(email.trim());
      toast.success(t('Se existir uma conta com este e-mail, receberá um link para redefinir a palavra-passe. Verifique também a pasta de spam.'));
    } catch (error) {
      toast.error(localizedErrorMessage(error, 'Não foi possível enviar o e-mail de recuperação.', t));
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] px-4 py-12">
      <div className="mx-auto max-w-md">
        <Link to="/" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="h-4 w-4" /> {t('Voltar à loja')}
        </Link>
        <section className="rounded-2xl border border-primary/20 bg-card p-6 shadow-xl shadow-black/20 sm:p-8">
          <div className="mb-7 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <ShieldCheck className="h-7 w-7" />
            </div>
            <h1 className="text-3xl font-bold text-primary">{t(isRegistering ? 'Criar conta' : 'Bem-vindo de volta')}</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              {t(isRegistering ? 'Crie a sua conta para guardar os seus dados e pedidos.' : 'Entre para consultar a sua conta e os seus pedidos.')}
            </p>
          </div>

          {!isFirebaseConfigured && (
            <p className="mb-5 rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-sm text-amber-200">
              {t('Configure as variáveis Firebase no ficheiro .env para ativar a autenticação.')}
            </p>
          )}

          <button
            type="button"
            disabled={!isFirebaseConfigured || submitting}
            onClick={handleGoogleSignIn}
            aria-label={t('Continuar com Google')}
            className="mb-5 flex w-full items-center justify-center gap-2 rounded-lg border border-white bg-white px-4 py-3 font-medium text-zinc-700 transition-colors hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span>{t('Continuar com')}</span>
            <span aria-hidden="true" className="inline-flex font-semibold">
              <span className="text-[#4285F4]">G</span>
              <span className="text-[#EA4335]">o</span>
              <span className="text-[#FBBC05]">o</span>
              <span className="text-[#4285F4]">g</span>
              <span className="text-[#34A853]">l</span>
              <span className="text-[#EA4335]">e</span>
            </span>
          </button>

          <div className="mb-5 flex items-center gap-3 text-xs text-muted-foreground">
            <div className="h-px flex-1 bg-border" /> {t('ou com e-mail')} <div className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isRegistering && (
              <label className="block text-sm">
                {t('Nome')}
                <input required value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
              </label>
            )}
            <label className="block text-sm">
              {t('E-mail')}
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
            </label>
            <label className="block text-sm">
              {t('Palavra-passe')}
              <input required minLength={6} type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={isRegistering ? 'new-password' : 'current-password'} className="mt-2 w-full rounded-lg border border-border bg-input-background px-4 py-3 outline-none focus:border-primary" />
            </label>
            {!isRegistering && (
              <button type="button" onClick={handlePasswordReset} className="text-sm text-primary hover:underline">
                {t('Esqueceu-se da palavra-passe?')}
              </button>
            )}
            <button type="submit" disabled={!isFirebaseConfigured || submitting} className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground transition-colors hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-50">
              {submitting ? <Loader2 className="h-5 w-5 animate-spin" /> : <Mail className="h-5 w-5" />}
              {t(isRegistering ? 'Criar conta' : 'Entrar')}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {t(isRegistering ? 'Já tem conta?' : 'Ainda não tem conta?')}{' '}
            <button type="button" onClick={() => setIsRegistering(!isRegistering)} className="font-semibold text-primary hover:underline">
              {t(isRegistering ? 'Entrar' : 'Criar conta')}
            </button>
          </p>
        </section>
      </div>
    </div>
  );
}
