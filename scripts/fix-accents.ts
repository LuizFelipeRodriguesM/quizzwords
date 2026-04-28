/**
 * Corrige acentos comuns em pt-BR nas frases dos chunks.
 *
 * Execute com: bun run scripts/fix-accents.ts
 */

import { readdirSync, readFileSync, writeFileSync } from "fs";
import { join } from "path";

const CHUNKS_DIR = "./data/phrases-chunks";

const PAIRS: Array<[RegExp, string]> = [
  [/\bvoce\b/g, "você"],
  [/\bVoce\b/g, "Você"],
  [/\bvoces\b/g, "vocês"],
  [/\bVoces\b/g, "Vocês"],
  [/\bnao\b/g, "não"],
  [/\bNao\b/g, "Não"],
  [/\bja\b/g, "já"],
  [/\bJa\b/g, "Já"],
  [/\bola\b/g, "olá"],
  [/\bOla\b/g, "Olá"],
  [/\bcafe\b/g, "café"],
  [/\bCafe\b/g, "Café"],
  [/\bcha\b/g, "chá"],
  [/\bagua\b/g, "água"],
  [/\bAgua\b/g, "Água"],
  [/\bproximo\b/g, "próximo"],
  [/\bproxima\b/g, "próxima"],
  [/\bonibus\b/g, "ônibus"],
  [/\bferias\b/g, "férias"],
  [/\bnumero\b/g, "número"],
  [/\bdolar\b/g, "dólar"],
  [/\bdolares\b/g, "dólares"],
  [/\btambem\b/g, "também"],
  [/\bportugues\b/g, "português"],
  [/\bingles\b/g, "inglês"],
  [/\bIngles\b/g, "Inglês"],
  [/\bestacao\b/g, "estação"],
  [/\binformacao\b/g, "informação"],
  [/\binformacoes\b/g, "informações"],
  [/\bopcao\b/g, "opção"],
  [/\bopcoes\b/g, "opções"],
  [/\bsituacao\b/g, "situação"],
  [/\brefeicao\b/g, "refeição"],
  [/\bconfirmacao\b/g, "confirmação"],
  [/\battencao\b/g, "atenção"],
  [/\bmedico\b/g, "médico"],
  [/\bmedica\b/g, "médica"],
  [/\bemergencia\b/g, "emergência"],
  [/\bpolicia\b/g, "polícia"],
  [/\bidentificacao\b/g, "identificação"],
  [/\bdocumentacao\b/g, "documentação"],
  [/\bmusica\b/g, "música"],
  [/\bmusicas\b/g, "músicas"],
  [/\bdistancia\b/g, "distância"],
  [/\bcabeca\b/g, "cabeça"],
  [/\bestomago\b/g, "estômago"],
  [/\bremedio\b/g, "remédio"],
  [/\bremedios\b/g, "remédios"],
  [/\balergico\b/g, "alérgico"],
  [/\balergica\b/g, "alérgica"],
  [/\balergia\b/g, "alergia"],
  [/\barea\b/g, "área"],
  [/\bareas\b/g, "áreas"],
  [/\bquilometro\b/g, "quilômetro"],
  [/\bquilometros\b/g, "quilômetros"],
  [/\bdirecao\b/g, "direção"],
  [/\bdirecoes\b/g, "direções"],
  [/\baviao\b/g, "avião"],
  [/\bportao\b/g, "portão"],
  [/\bportoes\b/g, "portões"],
  [/\bdiaria\b/g, "diária"],
  [/\bdiarias\b/g, "diárias"],
  [/\bbasico\b/g, "básico"],
  [/\bbasica\b/g, "básica"],
  [/\bdebito\b/g, "débito"],
  [/\bcredito\b/g, "crédito"],
  [/\btaxi\b/g, "táxi"],
  [/\bmetro\b/g, "metrô"],
  [/\btransito\b/g, "trânsito"],
  [/\bha quanto\b/g, "há quanto"],
  [/\bHa quanto\b/g, "Há quanto"],
  [/\bvolei\b/g, "vôlei"],
  [/\bsenha\b/g, "senha"],
  [/\baeroporto\b/g, "aeroporto"],
  [/\bautomovel\b/g, "automóvel"],
  [/\bvagao\b/g, "vagão"],
  [/\baviões\b/g, "aviões"],
  [/\bestrangeiro\b/g, "estrangeiro"],
  [/\bobrigado\b/g, "obrigado"],
  [/\bobrigada\b/g, "obrigada"],
  [/\bla\b/g, "lá"],
  [/\bLa\b/g, "Lá"],
  [/\bate\b/g, "até"],
  [/\bAte\b/g, "Até"],
  [/\bmae\b/g, "mãe"],
  [/\bpai\b/g, "pai"],
  [/\bestao\b/g, "estão"],
  [/\bEstao\b/g, "Estão"],
  [/\bvao\b/g, "vão"],
  [/\bVao\b/g, "Vão"],
  [/\besta\s+(bem|bom|boa|hoje|aqui|ali|la|lá|certo|errado|aberto|fechado|disponivel|disponível|ocupado|livre|pronto|atrasado|frio|quente|chovendo)/g, "está $1"],
  [/\bcomo\s+esta\b/g, "como está"],
  [/\bComo\s+esta\b/g, "Como está"],
  [/\btambem\b/g, "também"],
  [/\bTambem\b/g, "Também"],
  [/\beh\b/g, "é"],
  [/\bdisponivel\b/g, "disponível"],
  [/\bDisponivel\b/g, "Disponível"],
  [/\bdisponiveis\b/g, "disponíveis"],
  [/\bsao\b/g, "são"],
  [/\bSao\b/g, "São"],
  [/\bpoderia\b/g, "poderia"],
  [/\bgostaria\b/g, "gostaria"],
  [/\bduzia\b/g, "dúzia"],
  [/\bso\b/g, "só"],
  [/\bSo\b/g, "Só"],
  [/\bpra\b/g, "pra"],
  [/\bcoracao\b/g, "coração"],
  [/\bcoracoes\b/g, "corações"],
  [/\bquestao\b/g, "questão"],
  [/\bquestoes\b/g, "questões"],
  [/\botica\b/g, "ótica"],
  [/\botimo\b/g, "ótimo"],
  [/\botima\b/g, "ótima"],
  [/\botimos\b/g, "ótimos"],
  [/\botimas\b/g, "ótimas"],
  [/\bproprio\b/g, "próprio"],
  [/\bpropria\b/g, "própria"],
  [/\bunico\b/g, "único"],
  [/\bunica\b/g, "única"],
  [/\bingredient\b/g, "ingrediente"],
  [/\bagencia\b/g, "agência"],
  [/\bdolarizacao\b/g, "dolarização"],
  [/\bcansativo\b/g, "cansativo"],
  [/\beletronicos\b/g, "eletrônicos"],
  [/\beletronico\b/g, "eletrônico"],
  [/\bhospede\b/g, "hóspede"],
  [/\bhospedes\b/g, "hóspedes"],
  [/\binicio\b/g, "início"],
  [/\bservico\b/g, "serviço"],
  [/\btoalha\b/g, "toalha"],
  [/\bsacola\b/g, "sacola"],
  [/\bsacolas\b/g, "sacolas"],
  [/\bdescontao\b/g, "descontão"],
  [/\bproducao\b/g, "produção"],
  [/\beconomia\b/g, "economia"],
  [/\bdolar(?=\.|,| )/g, "dólar"],
];

function fixAccents() {
  const files = readdirSync(CHUNKS_DIR).filter((f) => f.endsWith(".json"));
  let totalChanges = 0;

  function fix(str: string): string {
    let result = str;
    for (const [pattern, replacement] of PAIRS) {
      result = result.replace(pattern, replacement);
    }
    return result;
  }

  for (const file of files) {
    const path = join(CHUNKS_DIR, file);
    const data = JSON.parse(readFileSync(path, "utf-8"));

    let fileChanges = 0;
    for (const phrase of data.phrases) {
      const newPt = fix(phrase.pt);
      if (newPt !== phrase.pt) {
        phrase.pt = newPt;
        fileChanges++;
      }
      if (phrase.context) {
        const newCtx = fix(phrase.context);
        if (newCtx !== phrase.context) {
          phrase.context = newCtx;
          fileChanges++;
        }
      }
    }

    if (fileChanges > 0) {
      writeFileSync(path, JSON.stringify(data, null, 2), "utf-8");
      console.log(`${file}: ${fileChanges} correcoes`);
      totalChanges += fileChanges;
    }
  }

  console.log(`\nTotal: ${totalChanges}`);
}

fixAccents();
