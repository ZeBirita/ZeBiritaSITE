import { useEffect, type ReactNode } from 'react';
import { ArrowLeft, ExternalLink, ShieldCheck } from 'lucide-react';
import { Link, useLocation } from 'react-router';
import { CookiePreferencesPanel } from '../components/CookiePreferencesPanel';
import { legalBusinessInfo } from '../config/legalBusinessInfo';
import { useLanguage } from '../context/LanguageContext';

const legalSections = [
  { id: 'privacidade', title: 'Privacidade e proteção de dados' },
  { id: 'cookies', title: 'Armazenamento local e cookies' },
  { id: 'termos', title: 'Termos de venda e entrega' },
  { id: 'litigios', title: 'Reclamações e resolução de litígios' },
] as const;

export function Legal() {
  const { t } = useLanguage();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) return;
    const sectionId = decodeURIComponent(location.hash.slice(1));
    window.requestAnimationFrame(() => {
      document.getElementById(sectionId)?.scrollIntoView({ block: 'start' });
    });
  }, [location.hash]);

  return (
    <div className="min-h-screen px-4 pb-16 pt-8 text-zinc-100 sm:px-6 sm:pt-12">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/#catalogo"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-semibold text-zinc-200 transition hover:border-amber-400/40 hover:text-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <ArrowLeft className="h-4 w-4" />
          {t('Voltar ao Cardápio')}
        </Link>

        <header className="mt-8 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/[0.06] px-3 py-1.5 text-xs font-bold uppercase tracking-[0.18em] text-sky-200">
            <ShieldCheck className="h-4 w-4" />
            {t('Informação e transparência')}
          </span>
          <h1 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">{t('Informação Legal')}</h1>
        </header>

        <div className="mt-9 grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)] lg:items-start">
          <nav
            aria-label={t('Navegação por secções legais')}
            className="top-24 -mx-4 flex gap-2 overflow-x-auto px-4 pb-2 lg:sticky lg:mx-0 lg:flex-col lg:overflow-visible lg:px-0"
          >
            {legalSections.map((section) => (
              <Link
                key={section.id}
                to={`#${section.id}`}
                className="shrink-0 rounded-xl border border-white/10 bg-[#121215] px-4 py-3 text-sm font-semibold text-zinc-300 transition hover:border-amber-400/40 hover:text-amber-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300 lg:w-full"
              >
                {t(section.title)}
              </Link>
            ))}
          </nav>

          <div className="min-w-0 space-y-5">
            <section id="privacidade" className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#121215]/90 p-5 sm:p-8">
              <h2 className="text-2xl font-black text-white sm:text-3xl">{t('Privacidade e proteção de dados')}</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('Responsável e contacto')}</p>
              <address className="mt-4 not-italic">
                <dl className="grid gap-3 text-sm sm:grid-cols-2">
                  <LegalDetail label={t('Titular / Operador Económico')} value={legalBusinessInfo.responsibleName} />
                  <LegalDetail label="NIF" value={legalBusinessInfo.nif} />
                  <LegalDetail label={t('Estabelecimento')} value={legalBusinessInfo.establishmentAddress} />
                  <LegalDetail label={t('Domicílio fiscal')} value={t(legalBusinessInfo.fiscalAddress)} />
                  <LegalDetail
                    label={t('E-mail')}
                    value={<a className="text-sky-300 underline underline-offset-2" href={`mailto:${legalBusinessInfo.email}`}>{legalBusinessInfo.email}</a>}
                  />
                  <LegalDetail
                    label={t('Telefone')}
                    value={<a className="text-sky-300 underline underline-offset-2" href={`tel:${legalBusinessInfo.phone.replaceAll(' ', '')}`}>{legalBusinessInfo.phone}</a>}
                  />
                </dl>
              </address>
              <h3 className="mt-7 font-bold text-white">{t('Dados tratados e finalidades')}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{t('Quando cria uma conta, o Firebase Authentication trata os dados de autenticação e o Firestore guarda o perfil com nome, e-mail, telefone e morada padrão, se fornecidos. O histórico de pedidos só é registado no Firestore para utilizadores autenticados.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('No checkout, o site usa os dados de contacto e entrega, os produtos e quantidades, o método de pagamento e as notas que introduzir para preparar uma mensagem de pedido no WhatsApp. Para visitantes, o site não grava o pedido no Firestore. A mensagem só é transmitida se o utilizador a enviar no WhatsApp.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('Se utilizar a localização ou o mapa, o navegador pode fornecer coordenadas; o site pode solicitar ao Nominatim a conversão dessas coordenadas em endereço. Não é necessário usar esta funcionalidade para preencher o checkout manualmente.')}</p>

              <h3 className="mt-7 font-bold text-white">{t('Bases e destinatários')}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{t('O tratamento dos dados necessários à conta e ao pedido assenta na execução de contrato ou de diligências pré-contratuais solicitadas pelo cliente. Os dados necessários à faturação e a outras obrigações fiscais são tratados para cumprimento de obrigações legais.')}</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-300">
                <li>{t('Firebase/Google: autenticação e, para contas autenticadas, perfil e pedidos no Firestore, incluindo cache persistente local.')}</li>
                <li>{t('Google Sheets e Apps Script: disponibilização pública do catálogo e dos horários, com cache local do catálogo no navegador.')}</li>
                <li>{t('Vercel: alojamento e entrega técnica do site.')}</li>
                <li>{t('WhatsApp/Meta: abertura do serviço externo com uma mensagem pré-preenchida; a transmissão depende do envio feito pelo utilizador.')}</li>
                <li>{t('Uber Eats: serviço externo usado apenas quando o cliente escolhe essa plataforma.')}</li>
                <li>{t('Leaflet via unpkg, OpenStreetMap e Nominatim: carregamento do mapa, tiles e consulta de endereço quando a funcionalidade de localização é usada.')}</li>
              </ul>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('Os fornecedores externos podem tratar dados segundo os seus próprios termos e configurações, incluindo fora do Espaço Económico Europeu. Para informações sobre destinatários, transferências e salvaguardas aplicáveis, contacte o responsável pelo tratamento.')}</p>

              <h3 className="mt-7 font-bold text-white">{t('Conservação e direitos')}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{t('Os dados da conta e do perfil são conservados enquanto a conta estiver ativa. Para solicitar a exclusão da conta e dos dados pessoais, contacte-nos pelo e-mail indicado ou use a opção disponível em Minha Conta. O pedido é tratado pelo responsável, sujeito às obrigações legais de conservação.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('Os registos fiscais e de faturação são conservados pelo prazo legal aplicável, incluindo dez anos quando exigido por lei. As mensagens de pedido no WhatsApp são usadas para a entrega, apoio ao cliente e tratamento de reclamações; o site não as elimina automaticamente.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('Pode solicitar acesso, retificação, apagamento, limitação ou oposição, quando aplicável, através do e-mail indicado. Pode ainda apresentar reclamação à CNPD.')}</p>
            </section>

            <section id="cookies" className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#121215]/90 p-5 sm:p-8">
              <h2 className="text-2xl font-black text-white sm:text-3xl">{t('Armazenamento local e cookies')}</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('O site usa localStorage para guardar a preferência de idioma, a cache do catálogo, a escolha de preferências identificada por zebirita_cookie_consent e a data local da última abertura exibida, para não repetir o vídeo no mesmo dia. O carrinho não é guardado em localStorage e a abertura não usa sessionStorage.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('O Firestore está configurado com cache local persistente, que usa armazenamento do navegador (IndexedDB) para os dados do Firebase. Isso não é um cookie. Não identificámos criação explícita de cookies pela aplicação nem scripts ativos de análise ou marketing.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('O site não carrega ferramentas opcionais de análise ou marketing. O armazenamento necessário para as funcionalidades atuais não é bloqueado pelo painel. A escolha “Aceitar Todos” fica registada, mas não ativa ferramentas inexistentes; qualquer ferramenta opcional futura deve aguardar consentimento válido.')}</p>
              <CookiePreferencesPanel />
            </section>

            <section id="termos" className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#121215]/90 p-5 sm:p-8">
              <h2 className="text-2xl font-black text-white sm:text-3xl">{t('Termos de venda e entrega')}</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('O site apresenta bebidas e outros produtos disponíveis para pedido em Portimão e localidades selecionadas. Os preços apresentados no catálogo e no checkout incluem IVA à taxa legal aplicável.')}</p>
              <h3 className="mt-6 font-bold text-white">{t('Valores e pagamento apresentados no checkout')}</h3>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-6 text-zinc-300">
                <li>{t('Se o subtotal dos produtos for inferior a 10 €, o checkout acrescenta a diferença necessária para atingir 10 €, identificada como taxa de pedido mínimo.')}</li>
                <li>{t('A taxa de entrega apresentada é 1 € para Portimão e 3 € para Alvor, Ferragudo e Parchal.')}</li>
                <li>{t('Para “Outras localidades”, a taxa está sujeita a confirmação pelo WhatsApp. O total mostrado antes dessa confirmação é provisório.')}</li>
                <li>{t('As formas de pagamento atualmente apresentadas são MB Way, Multibanco e dinheiro, conforme as opções disponíveis no checkout.')}</li>
              </ul>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('A seleção de uma localidade ou o preenchimento do checkout não garante cobertura nem prazo de entrega. A disponibilidade, a taxa final para outras localidades e as condições concretas devem ser confirmadas antes da aceitação do pedido.')}</p>

              <h3 className="mt-6 font-bold text-white">{t('Venda de bebidas alcoólicas e idade')}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{t('É proibida a venda e entrega de bebidas alcoólicas a menores de 18 anos. Na entrega pode ser solicitada a apresentação de documento oficial com fotografia para verificar a idade; se a maioridade não for comprovada, a entrega das bebidas alcoólicas será recusada. A declaração no checkout não substitui essa verificação.')}</p>

              <h3 className="mt-6 font-bold text-white">{t('Cancelamento, devolução e conformidade')}</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-300">{t('O direito de livre resolução e as exceções do artigo 17.º do Decreto-Lei n.º 24/2014 dependem do produto e dos requisitos legais aplicáveis. A exceção para bens suscetíveis de deterioração rápida pode aplicar-se ao gelo quando os requisitos legais se verifiquem; a refrigeração, por si só, não exclui a devolução de todas as bebidas. Bens selados abertos após a entrega podem estar excluídos quando não sejam suscetíveis de devolução por motivos de saúde ou higiene. Mantêm-se os direitos relativos a falta de conformidade, danos no transporte ou erro no pedido.')}</p>
            </section>

            <section id="litigios" className="scroll-mt-28 rounded-3xl border border-white/10 bg-[#121215]/90 p-5 sm:p-8">
              <h2 className="text-2xl font-black text-white sm:text-3xl">{t('Reclamações e resolução de litígios')}</h2>
              <p className="mt-3 text-sm leading-6 text-zinc-300">{t('Para resolução alternativa de litígios de consumo no Algarve, pode consultar o CIMAAL – Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo do Algarve.')}</p>
              <p className="mt-3 text-sm leading-6 text-zinc-300">Av. 5 de Outubro, n.º 55, R/C Dt.º, 8000-075 Faro<br /><a href="tel:+351289823135" className="text-sky-300 underline underline-offset-2">+351 289 823 135</a> · <a href="mailto:info@consumoalgarve.pt" className="text-sky-300 underline underline-offset-2">info@consumoalgarve.pt</a></p>
              <a
                href="https://www.consumoalgarve.pt/"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-xl border border-sky-300/25 bg-sky-300/[0.06] px-4 py-2 text-sm font-semibold text-sky-200 transition hover:bg-sky-300/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-sky-300"
              >
                CIMAAL – Centro de Informação, Mediação e Arbitragem de Conflitos de Consumo do Algarve
                <ExternalLink className="h-4 w-4 shrink-0" />
              </a>
              <p className="mt-3 text-sm text-zinc-300">
                <a href="https://www.consumidor.gov.pt/" target="_blank" rel="noopener noreferrer" className="text-sky-300 underline underline-offset-2">{t('Portal do Consumidor')}</a>
              </p>
              <p className="mt-6 text-sm leading-6 text-zinc-300">{t('Pode apresentar uma reclamação através do Livro de Reclamações Eletrónico no link direto abaixo.')}</p>
              <a
                href={legalBusinessInfo.complaintsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-11 items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-bold text-zinc-950 transition hover:bg-amber-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
              >
                {t('Livro de Reclamações Eletrónico')}
                <ExternalLink className="h-4 w-4" />
              </a>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}

function LegalDetail({ label, value }: { label: string; value: ReactNode }) {
  return (
    <div className="min-w-0 rounded-xl border border-white/[0.07] bg-black/20 p-3">
      <dt className="text-xs font-semibold uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-1 break-words text-zinc-100">{value}</dd>
    </div>
  );
}
