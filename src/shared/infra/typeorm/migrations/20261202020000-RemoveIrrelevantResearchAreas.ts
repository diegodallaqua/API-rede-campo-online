import { MigrationInterface, QueryRunner } from "typeorm";

// Remove do catálogo áreas de pesquisa sem relação com o grupo (agricultura
// familiar, sucessão no campo, ecologia aplicada, sustentabilidade, pecuária e
// tecnologia para o agro). Na computação mantêm-se apenas as áreas ligadas ao
// trabalho da equipe de desenvolvimento (apps, sites e sistemas para o campo);
// áreas teóricas, de infraestrutura ou duplicadas de outras já existentes saem.
//
// Áreas já vinculadas a publicações, notícias ou projetos NÃO são removidas:
// as FKs são RESTRICT e o vínculo indica que a área está em uso.
const RESEARCH_AREAS_TO_REMOVE: string[] = [
  // Tecnologia e Digital (seed inicial)
  "Automação Industrial",
  "Computação Quântica Aplicada",

  // Ecologia: zoologia/ecologia básica sem ligação com agroecossistemas
  "Ecologia Comportamental",
  "Ecologia Evolutiva",
  "Ecologia Molecular",
  "Ecologia de Aves",
  "Ecologia de Mamíferos",
  "Ecologia de Anfíbios e Répteis",
  "Ecologia de Peixes",
  "Ecologia do Fogo",
  "Ecologia Urbana",
  "Ecologia Costeira e Marinha",
  "Biogeografia",
  "Macroecologia",
  "Mastozoologia",
  "Ornitologia",
  "Herpetologia",
  "Ictiologia",
  "Zoologia de Invertebrados",

  // Sustentabilidade: foco urbano/industrial
  "Ecodesign",
  "Energia Eólica",
  "Bioplásticos e Biomateriais",
  "Cidades Sustentáveis",

  // Pecuária
  "Malacocultura",

  // Tecnologia: engenharia/indústria fora do contexto agrícola
  "Biotecnologia Industrial",
  "Mecatrônica",
  "Ciência dos Materiais",
  "Baterias e Armazenamento de Energia",
  "Manufatura Aditiva (Impressão 3D)",

  // Ciência da Computação: teoria, infraestrutura e áreas sem aplicação
  // no desenvolvimento de software para o agro
  "Algoritmos e Estruturas de Dados",
  "Teoria da Computação",
  "Complexidade Computacional",
  "Otimização Combinatória",
  "Computação Evolutiva e Algoritmos Genéticos",
  "Inteligência de Enxame",
  "Lógica Fuzzy",
  "Redes Neurais Artificiais",
  "Aprendizado por Reforço",
  "Aprendizado Federado",
  "IA Explicável (XAI)",
  "Ética em Inteligência Artificial",
  "Sistemas Multiagentes",
  "Representação do Conhecimento e Ontologias",
  "Web Semântica",
  "Mineração de Texto",
  "Sistemas de Recomendação",
  "Estatística Computacional",
  "Engenharia de Dados",
  "Bancos de Dados NoSQL",
  "Data Warehouses e Data Lakes",
  "Governança de Dados",
  "Criptografia",
  "Segurança de Redes",
  "Redes de Computadores",
  "Sistemas Distribuídos",
  "Computação de Alto Desempenho",
  "Computação Paralela",
  "Sistemas Operacionais",
  "Arquitetura de Computadores",
  "Virtualização e Contêineres",
  "DevOps",
  "Arquitetura de Software",
  "Microsserviços",
  "Engenharia de Requisitos",
  "Qualidade e Testes de Software",
  "Métodos Ágeis",
  "Computação Gráfica",
  "Realidade Virtual e Aumentada",
  "Pensamento Computacional",
  "Governo Eletrônico",
  "Computação Ubíqua e Pervasiva",
  "Sistemas Ciberfísicos",
  "Computação Verde",
  "Compiladores",
  "Linguagens de Programação",
  "Métodos Formais",
  "Computação Científica",
  "Reconhecimento de Padrões",
  "Processamento Digital de Sinais",
  "Processamento de Fala e Áudio",
  "Redes Definidas por Software",
  "Tolerância a Falhas",
  "Computação Móvel",
  "Análise de Redes Sociais",
  "Humanidades Digitais",
  "Informática em Saúde",
  "Detecção de Anomalias",
  "Aprendizado de Máquina Automatizado (AutoML)",
  "Engenharia de Software Experimental",
  "Teoria dos Grafos",
  "Computação Afetiva",
  "Recuperação de Informação",
];

export class RemoveIrrelevantResearchAreas20261202020000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const placeholders = RESEARCH_AREAS_TO_REMOVE.map(() => "?").join(", ");
    await queryRunner.query(
      `DELETE FROM \`researcharea\`
        WHERE \`name\` IN (${placeholders})
          AND NOT EXISTS (SELECT 1 FROM \`publicationhasresearcharea\` p WHERE p.\`research_area_id\` = \`researcharea\`.\`id\`)
          AND NOT EXISTS (SELECT 1 FROM \`newshasresearcharea\` n WHERE n.\`research_area_id\` = \`researcharea\`.\`id\`)
          AND NOT EXISTS (SELECT 1 FROM \`projecthasresearcharea\` pr WHERE pr.\`research_area_id\` = \`researcharea\`.\`id\`)`,
      RESEARCH_AREAS_TO_REMOVE
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    const placeholders = RESEARCH_AREAS_TO_REMOVE.map(() => "(?)").join(", ");
    await queryRunner.query(
      `INSERT IGNORE INTO \`researcharea\` (\`name\`) VALUES ${placeholders}`,
      RESEARCH_AREAS_TO_REMOVE
    );
  }
}
