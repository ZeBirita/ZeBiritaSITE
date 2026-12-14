const errorTranslations: Record<string, string> = {
  'auth/email-already-in-use': 'Este e-mail já está registado.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/invalid-credential': 'E-mail ou palavra-passe inválidos.',
  'auth/user-not-found': 'E-mail ou palavra-passe inválidos.',
  'auth/wrong-password': 'E-mail ou palavra-passe inválidos.',
  'auth/weak-password': 'A palavra-passe deve ter pelo menos 6 caracteres.',
  'auth/popup-closed-by-user': 'A autenticação com Google foi cancelada.',
  'auth/popup-blocked': 'O navegador bloqueou a janela de autenticação.',
  'auth/network-request-failed': 'Falha de ligação. Verifique a sua internet.',
  'auth/too-many-requests': 'Demasiadas tentativas. Tente novamente mais tarde.',
  'auth/operation-not-allowed': 'Este método de autenticação não está ativo.',
  'permission-denied': 'Não tem permissão para esta operação.',
  'failed-precondition': 'O Firestore não conseguiu executar a consulta. Verifique se o índice necessário está ativo.',
  'deadline-exceeded': 'A verificação do servidor demorou demasiado. Verifique a ligação e tente novamente.',
  'unauthenticated': 'A sua sessão expirou. Inicie sessão novamente.',
  'unavailable': 'Serviço indisponível. Tente novamente.',
};

export function localizedErrorMessage(
  error: unknown,
  fallback: string,
  t: (text: string) => string,
) {
  if (typeof error === 'object' && error !== null && 'code' in error && typeof error.code === 'string') {
    const translatedError = errorTranslations[error.code];
    if (translatedError) return t(translatedError);
  }
  return error instanceof Error ? error.message : t(fallback);
}
