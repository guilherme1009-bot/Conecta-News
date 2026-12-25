import type { ReactNode } from 'react';

interface LegalPageProps {
  title: string;
  description?: string;
  children: ReactNode;
}

export function LegalPageLayout({ title, description, children }: LegalPageProps) {
  return (
    <div className="container-portal py-10">
      <header className="border-b border-ink-100 pb-6">
        <h1 className="font-display text-3xl font-extrabold text-ink">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-ink-500">{description}</p>}
      </header>
      <div className="prose-editorial mt-8 max-w-editorial">{children}</div>
    </div>
  );
}

export function AboutPage() {
  return (
    <LegalPageLayout
      title="Sobre a Conecta News"
      description="Portal de jornalismo digital comprometido com a apuração, a precisão e a transparência."
    >
      <p>
        O Conecta News é um veículo digital de notícias que nasceu para oferecer
        cobertura jornalística com rigor, profundidade e independência. Nossa
        equipe busca apurar fatos, contextualizar informações e dar voz a
        diferentes perspectivas, sempre respeitando os princípios éticos do
        jornalismo.
      </p>

      <h2>Missão editorial</h2>
      <p>
        Produzir e publicar reportagens com apuração responsável, buscando a
        precisão dos fatos e a clareza da informação, para que o leitor
        compreenda o que acontece no Brasil, no Paraná e no mundo.
      </p>

      <h2>Compromissos</h2>
      <ul>
        <li><strong>Apuração:</strong> verificar fontes, cruzar dados e distinguir fato de opinião.</li>
        <li><strong>Precisão:</strong> corrigir erros de forma transparente e tempestiva.</li>
        <li><strong>Transparência:</strong> identificar fontes quando possível e explicar critérios editoriais.</li>
        <li><strong>Independência:</strong> separar conteúdo editorial de publicidade e interesses externos.</li>
        <li><strong>Responsabilidade:</strong> tratar temas sensíveis com cuidado e respeito.</li>
      </ul>

      <h2>Correções e atualizações</h2>
      <p>
        Quando uma matéria contém um erro, o Conecta News publica a correção e
        registra a alteração. Matérias atualizadas mantêm a data de atualização
        visível para o leitor. Para comunicar um erro, use a página de{' '}
        <a href="/correcao-de-noticias">Correção de notícias</a>.
      </p>

      <blockquote>
        Nota: informações institucionais específicas — como data de fundação,
        sede e equipe — serão preenchidas conforme definidas pela administração
        do portal.
      </blockquote>
    </LegalPageLayout>
  );
}

export function EditorialPolicyPage() {
  return (
    <LegalPageLayout
      title="Política Editorial"
      description="Princípios e critérios que orientam o trabalho jornalístico do Conecta News."
    >
      <p>
        O Conecta News é um portal de jornalismo digital dedicado à publicação de notícias e informações relevantes sobre o Brasil, o Paraná e o mundo. Nosso compromisso é oferecer conteúdo claro, responsável e contextualizado, contribuindo para que os leitores compreendam os acontecimentos e formem suas próprias opiniões.
      </p>
      <p>
        Esta Política Editorial apresenta os princípios que orientam a seleção, a apuração, a produção, a revisão e a publicação dos conteúdos do portal.
      </p>

      <h2>1. Princípios editoriais</h2>
      <p>O Conecta News orienta seu trabalho pelos seguintes princípios:</p>
      <ul>
        <li><strong>Precisão:</strong> buscar informações verificáveis e conferir nomes, datas, números, declarações e demais dados relevantes antes da publicação.</li>
        <li><strong>Responsabilidade:</strong> avaliar as possíveis consequências da publicação, respeitando a dignidade, a privacidade e os direitos das pessoas envolvidas.</li>
        <li><strong>Transparência:</strong> identificar as fontes sempre que possível e informar ao leitor quando houver limitações relevantes na apuração.</li>
        <li><strong>Independência editorial:</strong> orientar a publicação por critérios jornalísticos e pelo interesse público.</li>
        <li><strong>Pluralidade:</strong> apresentar diferentes perspectivas relevantes, especialmente em assuntos controversos, sem tratar alegações sem fundamento como equivalentes a fatos comprovados.</li>
        <li><strong>Clareza:</strong> utilizar linguagem acessível, objetiva e adequada ao público, sem comprometer a precisão das informações.</li>
      </ul>

      <h2>2. Editorias e áreas de cobertura</h2>
      <p>O Conecta News organiza seu conteúdo nas seguintes editorias:</p>
      <ul>
        <li><strong>Últimas:</strong> reúne as notícias mais recentes publicadas pelo portal, permitindo que o leitor acompanhe os acontecimentos e as atualizações mais atuais.</li>
        <li><strong>Brasil:</strong> aborda acontecimentos nacionais, políticas públicas, decisões governamentais, sociedade, segurança, serviços e outros assuntos de relevância para o país.</li>
        <li><strong>Paraná:</strong> acompanha os acontecimentos do estado, incluindo decisões estaduais, municípios, serviços públicos, economia, sociedade e temas de interesse da população paranaense.</li>
        <li><strong>Mundo:</strong> apresenta acontecimentos internacionais, relações entre países, conflitos, diplomacia, decisões de governos estrangeiros e outros fatos de relevância global.</li>
        <li><strong>Política:</strong> cobre os poderes Executivo, Legislativo e Judiciário, eleições, partidos, políticas públicas, decisões institucionais e demais assuntos relacionados à vida política. A cobertura deve distinguir fatos, declarações, propostas e análises, com tratamento equilibrado e baseado em evidências.</li>
        <li><strong>Economia:</strong> aborda indicadores econômicos, emprego, renda, inflação, empresas, comércio, mercado, finanças públicas e outros assuntos que influenciam a atividade econômica e a vida da população.</li>
        <li><strong>Tecnologia:</strong> acompanha inovações tecnológicas, ciência aplicada, inteligência artificial, segurança digital, plataformas, produtos e tendências tecnológicas relevantes para a sociedade.</li>
        <li><strong>Esportes:</strong> cobre competições, equipes, atletas, resultados, modalidades esportivas e acontecimentos relevantes do cenário esportivo regional, nacional e internacional.</li>
        <li><strong>Cultura:</strong> apresenta notícias sobre música, literatura, cinema, artes, eventos culturais, manifestações artísticas, patrimônio e outras expressões culturais.</li>
        <li><strong>Educação:</strong> aborda políticas educacionais, escolas, universidades, ensino, oportunidades educacionais, pesquisas, avaliações e temas relacionados à formação dos estudantes.</li>
        <li><strong>Saúde:</strong> publica informações sobre saúde pública, prevenção, pesquisas, serviços de saúde, campanhas, políticas sanitárias e outros assuntos relevantes para o bem-estar coletivo. Informações médicas devem ser tratadas com cautela e, sempre que possível, baseadas em fontes especializadas e reconhecidas.</li>
      </ul>
      <p>
        A classificação de cada notícia considera seu assunto principal. Quando um acontecimento se relacionar a mais de uma editoria, o portal poderá escolher a categoria que melhor represente o foco da matéria.
      </p>

      <h2>3. Apuração e verificação das informações</h2>
      <p>
        O Conecta News busca publicar informações apoiadas em fontes identificáveis e evidências verificáveis. A apuração pode utilizar documentos públicos, comunicados oficiais, entrevistas, dados estatísticos, pesquisas, instituições reconhecidas, agências de notícias e outros meios legítimos de obtenção de informações.
      </p>
      <p>Antes da publicação, devem ser conferidos, conforme a natureza da matéria:</p>
      <ul>
        <li>A origem e a credibilidade das informações;</li>
        <li>Os nomes, cargos, datas, locais e números mencionados;</li>
        <li>O contexto das declarações e dos acontecimentos;</li>
        <li>A correspondência entre o título e o conteúdo;</li>
        <li>A existência de informações contraditórias ou ainda não confirmadas.</li>
      </ul>
      <p>
        Quando uma informação importante não puder ser confirmada de maneira independente, essa limitação deverá ser indicada de forma clara. Rumores, publicações virais e mensagens sem origem verificável não devem ser apresentados como fatos confirmados.
      </p>

      <h2>4. Fontes e atribuição de informações</h2>
      <p>
        O portal procura identificar a origem das informações utilizadas nas matérias, incluindo documentos, órgãos públicos, instituições, especialistas, entrevistados e veículos que tenham divulgado informações relevantes.
      </p>
      <p>
        Quando uma notícia se basear em material publicado originalmente por outra organização, a origem deverá ser atribuída de maneira adequada, com link para a publicação original quando disponível e pertinente.
      </p>
      <p>
        A atribuição de uma fonte não substitui a verificação das informações. O Conecta News deve evitar a reprodução integral de textos de terceiros sem autorização ou fundamento legal, privilegiando a produção de textos próprios, a contextualização e o respeito aos direitos autorais.
      </p>
      <p>
        Fontes anônimas somente devem ser consideradas em situações justificadas pelo interesse público, com avaliação cuidadosa da credibilidade e dos riscos envolvidos. A identidade de uma fonte poderá ser protegida quando houver justificativa legítima e condições para preservar sua segurança.
      </p>

      <h2>5. Imparcialidade e cobertura política</h2>
      <p>
        O Conecta News busca tratar assuntos políticos com rigor factual, independência editorial e respeito à pluralidade de opiniões.
      </p>
      <p>
        A cobertura de governos, partidos, autoridades, candidatos e instituições deve ser baseada em fatos verificáveis, documentos, declarações atribuídas e contexto relevante. O portal não deve alterar informações para favorecer ou prejudicar pessoas, partidos ou grupos políticos.
      </p>
      <p>
        Em matérias que envolvam acusações, controvérsias ou críticas relevantes, a redação buscará ouvir as partes envolvidas sempre que for pertinente e viável. Quando uma manifestação não tiver sido obtida antes da publicação, isso poderá ser informado ao leitor, conforme a situação.
      </p>
      <p>
        Notícias, análises e opiniões devem ser diferenciadas. Avaliações pessoais não devem ser apresentadas como fatos comprovados, e opiniões, quando publicadas, devem ser identificadas de maneira clara.
      </p>

      <h2>6. Títulos, imagens e apresentação do conteúdo</h2>
      <p>
        Os títulos devem representar fielmente o conteúdo das matérias e informar o leitor sobre o assunto principal. O Conecta News evita títulos enganosos, sensacionalistas ou que exagerem as consequências de um acontecimento.
      </p>
      <p>
        Fotografias, vídeos, ilustrações e outros recursos visuais devem respeitar os direitos autorais, a privacidade e a dignidade das pessoas retratadas. Sempre que necessário, devem incluir créditos e informações sobre a origem.
      </p>
      <p>
        Imagens ilustrativas não devem ser apresentadas de forma que induza o leitor a acreditar que retratam diretamente o acontecimento noticiado. Imagens geradas ou significativamente alteradas por inteligência artificial devem ser identificadas quando sua natureza puder causar confusão sobre a realidade dos fatos.
      </p>

      <h2>7. Uso de inteligência artificial e ferramentas digitais</h2>
      <p>
        O Conecta News poderá utilizar ferramentas digitais e recursos de inteligência artificial como apoio à pesquisa, organização de informações, revisão textual, elaboração de rascunhos e outras etapas do trabalho editorial.
      </p>
      <p>
        Essas ferramentas não substituem a verificação das informações nem a responsabilidade editorial pela publicação. Conteúdos produzidos com esse auxílio devem ser revisados antes de sua divulgação, com atenção especial a dados, citações, nomes, datas e referências.
      </p>
      <p>
        O portal não deve publicar como verdade informações inventadas, fontes inexistentes ou declarações fabricadas por ferramentas automatizadas. A inteligência artificial deve ser utilizada como instrumento de apoio, e não como substituta da apuração jornalística.
      </p>

      <h2>8. Correções e atualizações</h2>
      <p>
        O Conecta News reconhece a importância de corrigir erros identificados após a publicação.
      </p>
      <p>
        Quando for constatado um erro relevante, o conteúdo poderá ser corrigido ou atualizado, procurando preservar a clareza sobre a informação modificada. Alterações substanciais deverão ser sinalizadas quando isso for necessário para a compreensão do leitor.
      </p>
      <p>
        Os leitores podem solicitar correções pelo e-mail conectanewsbrasil@gmail.com, informando o link da matéria, o trecho questionado e, se possível, as evidências que fundamentam o pedido.
      </p>
      <p>
        As solicitações serão avaliadas conforme os fatos apresentados. O envio de um pedido não garante automaticamente a alteração do conteúdo, mas será considerado de acordo com os critérios editoriais.
      </p>

      <h2>9. Direito de resposta e manifestações</h2>
      <p>
        Pessoas, empresas e instituições mencionadas em conteúdos do Conecta News podem encaminhar esclarecimentos, contestações ou solicitações relacionadas às informações publicadas.
      </p>
      <p>
        Essas manifestações serão avaliadas considerando sua pertinência, os elementos apresentados, o interesse público e a legislação aplicável. Quando cabível, o portal buscará assegurar tratamento adequado aos pedidos de correção e direito de resposta.
      </p>

      <h2>10. Independência e conteúdo comercial</h2>
      <p>
        As decisões editoriais devem ser orientadas por critérios jornalísticos e pelo interesse público.
      </p>
      <p>
        O Conecta News pode exibir publicidade por meio do Conecta Ads, sempre identificada de forma clara com o selo "Publicidade", de modo a diferenciá-la das notícias produzidas editorialmente.
      </p>
      <p>
        A existência de uma relação comercial não deve ser apresentada como prova da veracidade de uma informação nem justificar a publicação de conteúdo enganoso.
      </p>

      <h2>11. Respeito, privacidade e responsabilidade</h2>
      <p>
        O portal busca respeitar a privacidade, a honra, a imagem e a dignidade das pessoas. A divulgação de informações pessoais deve ser avaliada de acordo com sua relevância jornalística e o interesse público, evitando exposição desnecessária.
      </p>
      <p>
        Temas que envolvam crianças, adolescentes, vítimas, pessoas em situação de vulnerabilidade ou acusações ainda não comprovadas exigem cuidado especial. A linguagem utilizada deve evitar preconceito, discriminação, humilhação e conclusões precipitadas.
      </p>
      <p>
        A liberdade de informar deve ser exercida com responsabilidade, observando os direitos fundamentais e a legislação aplicável.
      </p>

      <h2>12. Compromisso com os leitores</h2>
      <p>
        O Conecta News busca desenvolver uma relação de confiança com seu público por meio de informações claras, verificáveis e relevantes.
      </p>
      <p>
        Sugestões de pauta, apontamentos, pedidos de correção e manifestações podem ser encaminhados pelo canal de contato do portal:
      </p>
      <p>
        E-mail: conectanewsbrasil@gmail.com
      </p>
      <p>
        Esta Política Editorial poderá ser atualizada para refletir mudanças nas práticas jornalísticas, nas ferramentas utilizadas e na organização do portal.
      </p>

      <blockquote>Conecta News — Informação com responsabilidade.</blockquote>
    </LegalPageLayout>
  );
}

export function PrivacyPolicyPage() {
  return (
    <LegalPageLayout
      title="Política de Privacidade"
      description="Como o Conecta News trata os dados dos leitores e usuários."
    >
      <p>Última atualização: 27 de outubro de 2026</p>
      <p>Contato para assuntos de privacidade: conectanewsbrasil@gmail.com</p>

      <h2>1. Apresentação</h2>
      <p>
        O Conecta News respeita a privacidade dos usuários e busca tratar dados pessoais de maneira responsável, transparente e limitada às finalidades necessárias ao funcionamento do portal.
      </p>
      <p>
        Esta Política de Privacidade explica as práticas de tratamento de dados pessoais relacionadas aos recursos conhecidos do Conecta News, especialmente o cadastro de jornalistas e o formulário de contato.
      </p>
      <p>
        Como o portal utiliza serviços tecnológicos para hospedagem e funcionamento, os dados efetivamente tratados e os eventuais registros técnicos deverão ser confirmados antes da publicação definitiva desta Política.
      </p>

      <h2>2. Responsável pelo tratamento</h2>
      <p>
        O Conecta News é um projeto independente, ainda sem empresa formalizada.
      </p>
      <p>
        A identificação da pessoa natural ou jurídica que efetivamente determina as finalidades e os meios do tratamento de dados deverá ser confirmada e divulgada de maneira adequada.
      </p>
      <p>
        Canal de contato: conectanewsbrasil@gmail.com
      </p>
      <p>
        O fato de o projeto ainda não possuir CNPJ não elimina, por si só, as obrigações legais eventualmente aplicáveis ao responsável pelo tratamento.
      </p>

      <h2>3. Dados pessoais que podem ser tratados</h2>
      <p>Com base nas funcionalidades atualmente informadas, as seguintes categorias devem ser consideradas:</p>

      <h3>3.1. Cadastro de jornalistas</h3>
      <p>O cadastro poderá envolver:</p>
      <ul>
        <li>Nome;</li>
        <li>Endereço de e-mail;</li>
        <li>Outras informações eventualmente solicitadas pelo formulário, caso existam.</li>
      </ul>
      <p>
        As duas primeiras informações foram identificadas como dados possivelmente tratados. Os campos efetivamente solicitados e armazenados deverão ser confirmados na configuração real do portal.
      </p>

      <h3>3.2. Formulário de contato</h3>
      <p>
        As informações fornecidas voluntariamente por quem entra em contato poderão ser utilizadas para compreender e responder à solicitação.
      </p>
      <p>
        Os campos efetivamente coletados pelo formulário, incluindo a eventual solicitação de nome, e-mail ou mensagem, precisam ser verificados antes da publicação definitiva.
      </p>

      <h3>3.3. Registros técnicos</h3>
      <p>
        A hospedagem, a infraestrutura ou os serviços integrados ao portal podem gerar registros técnicos, como endereço IP, informações do navegador, registros de acesso ou dados relacionados à segurança.
      </p>
      <p>
        Não está confirmado quais desses dados são coletados ou armazenados pelo Conecta News ou por seus fornecedores. Essa informação deverá ser verificada tecnicamente e descrita nesta Política quando aplicável.
      </p>

      <h2>4. Finalidades do tratamento</h2>
      <p>Quando houver tratamento dos dados descritos nesta Política, as finalidades poderão incluir, conforme a funcionalidade efetivamente utilizada:</p>
      <ul>
        <li>Receber e administrar cadastros de jornalistas;</li>
        <li>Gerenciar permissões de acesso às áreas restritas;</li>
        <li>Responder a mensagens enviadas pelo formulário de contato;</li>
        <li>Proteger o funcionamento e a segurança do portal, quando houver tratamento de dados técnicos para essa finalidade;</li>
        <li>Cumprir obrigações legais ou atender solicitações legítimas de autoridades competentes, quando aplicável.</li>
      </ul>
      <p>
        Os dados não deverão ser utilizados para finalidades incompatíveis com aquelas informadas aos titulares.
      </p>

      <h2>5. Bases legais</h2>
      <p>
        Cada operação de tratamento deverá possuir uma base legal adequada, conforme a Lei Geral de Proteção de Dados Pessoais (LGPD).
      </p>
      <p>
        A base legal aplicável poderá variar conforme a finalidade, a natureza da interação e as circunstâncias concretas do tratamento.
      </p>
      <p>
        Esta Política não presume que todos os tratamentos sejam baseados em consentimento, nem que uma única base legal se aplique a todas as operações.
      </p>
      <p>
        As bases legais efetivamente utilizadas deverão ser identificadas e documentadas pelo responsável antes da publicação definitiva desta Política.
      </p>

      <h2>6. Compartilhamento de dados</h2>
      <p>
        Não está confirmado se os dados são acessados ou processados por fornecedores de hospedagem, autenticação, armazenamento, envio de mensagens ou outros serviços integrados.
      </p>
      <p>
        O responsável deverá identificar os fornecedores que efetivamente tratam dados pessoais, as finalidades desse tratamento e as condições aplicáveis de compartilhamento.
      </p>
      <p>
        Quando houver compartilhamento, ele deverá ocorrer de acordo com a legislação aplicável e com as finalidades informadas aos titulares.
      </p>
      <p>
        Esta Política não declara que os dados nunca são compartilhados, pois essa informação depende de verificação técnica.
      </p>

      <h2>7. Cookies, publicidade e tecnologias semelhantes</h2>
      <p>
        O Conecta News não utiliza cookies de rastreamento nem perfis de comportamento do leitor.
      </p>
      <p>
        O portal exibe publicidade por meio do Conecta Ads. A escolha dos anúncios é feita por rotação de campanhas contratadas e por período de veiculação — não por perfilamento ou histórico de navegação do visitante.
      </p>
      <p>
        Para medição de resultados comerciais, são registradas apenas contagens agregadas de exibições e cliques dos anúncios, processadas nos servidores do portal, sem identificar visitantes.
      </p>
      <p>
        Registros técnicos da hospedagem e de eventuais serviços integrados deverão continuar sendo verificados e descritos nesta Política quando aplicável.
      </p>

      <h2>8. Armazenamento e segurança</h2>
      <p>
        O Conecta News busca adotar cuidados proporcionais para proteger os dados pessoais contra acesso não autorizado, perda, alteração ou divulgação indevida.
      </p>
      <p>
        As medidas efetivamente implementadas, como controles de acesso, proteção de credenciais e recursos de segurança oferecidos pela infraestrutura, deverão ser verificadas antes de qualquer descrição técnica específica.
      </p>
      <p>
        Os dados deverão ser conservados apenas pelo período necessário às finalidades aplicáveis, observadas as obrigações legais e as demais hipóteses de conservação permitidas pela legislação.
      </p>
      <p>
        O prazo efetivo de retenção dos dados de cadastro, contato e registros técnicos ainda deverá ser definido e documentado.
      </p>

      <h2>9. Direitos dos titulares</h2>
      <p>Nos termos da legislação aplicável, especialmente da LGPD quando incidente sobre o tratamento, os titulares podem exercer direitos como:</p>
      <ul>
        <li>Confirmar a existência de tratamento de seus dados pessoais;</li>
        <li>Solicitar acesso aos dados;</li>
        <li>Solicitar a correção de dados incompletos, inexatos ou desatualizados;</li>
        <li>Solicitar bloqueio, anonimização ou eliminação nas hipóteses previstas em lei;</li>
        <li>Solicitar informações sobre compartilhamentos;</li>
        <li>Solicitar a eliminação de dados tratados com consentimento, observadas as exceções legais;</li>
        <li>Revogar o consentimento, quando essa for a base legal aplicável;</li>
        <li>Apresentar solicitações e obter informações sobre o tratamento realizado.</li>
      </ul>
      <p>
        O atendimento dependerá da natureza do pedido, da legislação aplicável e da verificação necessária para proteger os dados contra solicitações fraudulentas.
      </p>

      <h2>10. Como exercer seus direitos</h2>
      <p>
        Os pedidos relacionados à privacidade e aos dados pessoais podem ser encaminhados para:
      </p>
      <p>
        conectanewsbrasil@gmail.com
      </p>
      <p>
        Para facilitar o atendimento, descreva a solicitação e indique a funcionalidade do portal relacionada ao pedido.
      </p>
      <p>
        O Conecta News avaliará a solicitação e responderá nos prazos e nas condições estabelecidas pela legislação aplicável.
      </p>
      <p>
        Não envie senhas ou documentos pessoais desnecessários por e-mail.
      </p>

      <h2>11. Dados de crianças e adolescentes</h2>
      <p>
        O portal deverá observar as regras legais aplicáveis caso trate dados pessoais de crianças ou adolescentes.
      </p>
      <p>
        Não se deve presumir que o cadastro de jornalistas seja destinado exclusivamente a adultos sem que essa regra tenha sido efetivamente estabelecida.
      </p>
      <p>
        Caso o portal aceite cadastros de menores de idade, o responsável deverá avaliar os requisitos legais pertinentes, considerando a natureza do tratamento e o melhor interesse de crianças e adolescentes.
      </p>

      <h2>12. Links externos</h2>
      <p>
        O portal poderá apresentar links para páginas de terceiros.
      </p>
      <p>
        As práticas de privacidade desses serviços são de responsabilidade de seus respectivos operadores. Recomenda-se consultar as políticas de privacidade dos sites externos antes de fornecer informações pessoais a eles.
      </p>

      <h2>13. Alterações desta Política</h2>
      <p>
        Esta Política poderá ser atualizada para refletir mudanças nas funcionalidades, nos fornecedores, nas práticas de tratamento ou na legislação aplicável.
      </p>
      <p>
        A versão vigente será disponibilizada nesta página, com a respectiva data de atualização.
      </p>
      <p>
        Mudanças relevantes deverão ser comunicadas quando exigido pela legislação aplicável.
      </p>

      <h2>14. Contato</h2>
      <p>
        Para dúvidas, solicitações ou comunicações sobre privacidade:
      </p>
      <p>
        E-mail: conectanewsbrasil@gmail.com
      </p>

      <h2>15. Disposições finais</h2>
      <p>
        Esta Política descreve as práticas conhecidas no momento de sua elaboração e não substitui a verificação técnica dos sistemas utilizados pelo Conecta News.
      </p>
      <p>
        As informações sobre dados coletados, bases legais, fornecedores, segurança e períodos de conservação deverão ser confirmadas antes da publicação definitiva, para que o documento corresponda ao funcionamento real do portal.
      </p>
    </LegalPageLayout>
  );
}

export function TermsPage() {
  return (
    <LegalPageLayout
      title="Termos de Uso"
      description="Regras para o uso do portal Conecta News."
    >
      <p>Última atualização: 27 de outubro de 2026</p>
      <p>Contato: conectanewsbrasil@gmail.com</p>

      <h2>1. Apresentação</h2>
      <p>
        O Conecta News é um projeto independente de comunicação jornalística digital, dedicado à publicação de notícias e informações de interesse público sobre o Brasil, o Paraná e o mundo.
      </p>
      <p>
        Estes Termos de Uso estabelecem as condições gerais de acesso e utilização do portal, incluindo suas matérias, páginas, recursos de cadastro e canais de contato.
      </p>
      <p>
        Ao acessar e utilizar o portal, o usuário declara estar ciente destas condições e compromete-se a respeitar a legislação aplicável.
      </p>

      <h2>2. Finalidade do portal</h2>
      <p>
        O Conecta News tem como finalidade informar seus leitores por meio de conteúdos jornalísticos, informativos e institucionais.
      </p>
      <p>
        As informações publicadas são produzidas a partir de apuração editorial, consulta a fontes e análise de informações disponíveis. O portal busca apresentar os acontecimentos com clareza, precisão e responsabilidade.
      </p>
      <p>
        Embora sejam adotados cuidados editoriais, informações podem precisar de atualização, complementação ou correção após a publicação.
      </p>

      <h2>3. Acesso ao conteúdo</h2>
      <p>
        O acesso às notícias e aos conteúdos públicos do Conecta News é destinado à consulta informativa.
      </p>
      <p>
        O usuário compromete-se a utilizar o portal de forma lícita, respeitando os direitos de terceiros, a privacidade, a propriedade intelectual e a integridade dos sistemas.
      </p>
      <p>
        É proibido utilizar o portal para atividades ilícitas, tentativas de acesso não autorizado, interferência no funcionamento dos sistemas ou outras práticas que violem a legislação aplicável.
      </p>

      <h2>4. Propriedade intelectual</h2>
      <p>
        Os textos originais, a identidade visual, os elementos gráficos, os logotipos e outros materiais próprios do Conecta News são protegidos pela legislação aplicável, conforme a titularidade e os direitos incidentes sobre cada elemento.
      </p>
      <p>
        A leitura e o compartilhamento de links das matérias são permitidos.
      </p>
      <p>
        A reprodução integral, a adaptação, a distribuição ou a exploração comercial de conteúdos próprios dependem de autorização prévia, quando exigida por lei.
      </p>
      <p>
        A utilização de fotografias, ilustrações, documentos, marcas ou outros materiais de terceiros respeita os direitos de seus respectivos titulares e as condições legais aplicáveis.
      </p>
      <p>
        A citação de trechos deve observar os limites legais, a finalidade da utilização e a identificação adequada da fonte.
      </p>

      <h2>5. Cadastro de jornalistas e acesso administrativo</h2>
      <p>
        O portal possui recursos destinados ao cadastro de jornalistas e à administração interna.
      </p>
      <p>
        O acesso a essas áreas depende das permissões atribuídas a cada conta. O cadastro, por si só, não representa garantia de contratação, vínculo empregatício, remuneração ou autorização automática para publicar conteúdos.
      </p>
      <p>
        Os usuários autorizados devem fornecer informações verdadeiras, manter suas credenciais em segurança e utilizar os acessos exclusivamente para as finalidades autorizadas.
      </p>
      <p>
        É proibido compartilhar credenciais de forma não autorizada, tentar acessar contas de terceiros ou utilizar permissões administrativas para finalidades indevidas.
      </p>
      <p>
        O Conecta News poderá revisar permissões e suspender acessos quando houver suspeita fundamentada de uso indevido, risco à segurança ou violação destes Termos, respeitada a legislação aplicável.
      </p>

      <h2>6. Conteúdo jornalístico e fontes externas</h2>
      <p>
        O Conecta News procura verificar as informações antes de publicá-las e identificar as fontes relevantes sempre que apropriado.
      </p>
      <p>
        Links para páginas externas podem ser incluídos para facilitar a consulta a documentos, comunicados e outras fontes. O conteúdo e as práticas desses sites são de responsabilidade de seus respectivos operadores.
      </p>
      <p>
        A presença de um link externo não representa, por si só, endosso de todo o conteúdo do site indicado.
      </p>

      <h2>7. Correções e atualizações</h2>
      <p>
        O Conecta News poderá corrigir, atualizar, complementar ou retirar conteúdos quando necessário, inclusive para corrigir erros factuais, respeitar direitos, atender obrigações legais ou evitar a divulgação de informações indevidas.
      </p>
      <p>
        Pedidos de correção ou contestação podem ser enviados para conectanewsbrasil@gmail.com, com a identificação da matéria e a descrição objetiva do problema.
      </p>
      <p>
        Os pedidos serão avaliados editorialmente, sem garantia de alteração automática do conteúdo.
      </p>

      <h2>8. Disponibilidade do portal</h2>
      <p>
        O Conecta News busca manter o portal acessível, mas não garante funcionamento ininterrupto, ausência de falhas ou disponibilidade permanente de todos os recursos.
      </p>
      <p>
        Poderão ocorrer interrupções para manutenção, atualizações, falhas técnicas ou situações fora do controle do projeto.
      </p>

      <h2>9. Privacidade e proteção de dados</h2>
      <p>
        O tratamento de dados pessoais relacionado ao uso do portal é explicado na Política de Privacidade do Conecta News.
      </p>
      <p>
        Os usuários devem consultar esse documento para compreender quais dados podem ser tratados, as finalidades correspondentes e os canais para exercer seus direitos.
      </p>

      <h2>10. Limites legais</h2>
      <p>
        Estes Termos não excluem nem restringem direitos ou responsabilidades que não possam ser afastados pela legislação aplicável.
      </p>
      <p>
        Nenhuma disposição deve ser interpretada como autorização para descumprir deveres legais, violar direitos de terceiros ou afastar responsabilidades legalmente atribuídas ao Conecta News ou a outros agentes.
      </p>

      <h2>11. Alterações destes Termos</h2>
      <p>
        Estes Termos poderão ser atualizados para refletir mudanças no funcionamento do portal, nas suas atividades ou na legislação aplicável.
      </p>
      <p>
        A versão vigente será disponibilizada nesta página, acompanhada da data de atualização.
      </p>
      <p>
        Quando uma mudança exigir comunicação específica, ela será realizada conforme as exigências legais aplicáveis.
      </p>

      <h2>12. Contato</h2>
      <p>
        Dúvidas, solicitações e comunicações relacionadas a estes Termos podem ser encaminhadas para:
      </p>
      <p>
        E-mail: conectanewsbrasil@gmail.com
      </p>

      <h2>13. Disposições finais</h2>
      <p>
        Estes Termos devem ser interpretados de acordo com a legislação brasileira aplicável.
      </p>
      <p>
        Eventuais controvérsias serão tratadas conforme as regras legais de competência e os direitos assegurados às partes.
      </p>
    </LegalPageLayout>
  );
}

export function CorrectionPage() {
  return (
    <LegalPageLayout
      title="Correção de notícias"
      description="Canal para comunicar erros em matérias publicadas."
    >
      <p>
        O Conecta News se compromete a corrigir erros de forma transparente e
        tempestiva. Se você identificou uma informação incorreta em uma
        reportagem, comunique pelo formulário de contato, escolhendo a
        categoria "Correção de informação".
      </p>

      <h2>Como comunicar</h2>
      <p>
        Ao enviar sua mensagem, informe:
      </p>
      <ul>
        <li>O título da matéria ou o link.</li>
        <li>A informação que você considera incorreta.</li>
        <li>A fonte correta, se disponível.</li>
        <li>Seu contato para retorno.</li>
      </ul>

      <p>
        A redação analisará a solicitação e, se confirmado o erro, publicará a
        correção na própria matéria, registrando a data de atualização.
      </p>

      <p>
        Pedidos de correção também podem ser enviados para conectanewsbrasil@gmail.com.
      </p>

      <p>
        <a href="/contato">Ir para o formulário de contato</a>
      </p>
    </LegalPageLayout>
  );
}
