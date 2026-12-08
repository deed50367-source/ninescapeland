/** Local threat indicator checks only: never fetch visitor-supplied URLs. */
export function blockedLinkHosts(text: string): string[] {
  const normalized = text.replace(/\[\.\]|\(\.\)/g, '.').replace(/hxxps?:/gi, 'https:');
  const matches = [...normalized.matchAll(/(?:[a-z0-9-]+\.)*drshare\.online\.?/gi)];
  return matches.some(match => {
    const host = match[0];
    const start = match.index;
    const before = normalized[start - 1] ?? '';
    const after = normalized[start + host.length] ?? '';
    return !/[a-z0-9_-]/i.test(before) && !/[a-z0-9_.-]/i.test(after);
  }) ? ['drshare.online'] : [];
}

export function linkSafetyReply(language = 'en'): string {
  const replies: Record<string, string> = {
    en: 'This message contains a known high-risk link. We will not open it or process linked files. Please remove the link and describe your project directly here.',
    es: 'Este mensaje contiene un enlace de alto riesgo conocido. No lo abriremos ni procesaremos sus archivos. Elimine el enlace y describa su proyecto aquí.',
    de: 'Diese Nachricht enthält einen bekannten Hochrisiko-Link. Wir öffnen ihn nicht und verarbeiten keine verknüpften Dateien. Entfernen Sie den Link und beschreiben Sie Ihr Projekt hier.',
    fr: 'Ce message contient un lien connu à haut risque. Nous ne l’ouvrirons pas et ne traiterons pas les fichiers liés. Retirez le lien et décrivez votre projet ici.',
    pt: 'Esta mensagem contém um link conhecido de alto risco. Não o abriremos nem processaremos os arquivos vinculados. Remova o link e descreva seu projeto aqui.',
    ar: 'تحتوي هذه الرسالة على رابط معروف عالي الخطورة. لن نفتحه أو نعالج الملفات المرتبطة به. يرجى إزالة الرابط ووصف مشروعك هنا مباشرةً.',
    zh: '此消息包含已知高风险链接，我们不会打开链接或处理关联文件。请移除链接，直接在这里描述项目需求。',
  };
  return replies[language.split('-')[0]] ?? replies.en;
}