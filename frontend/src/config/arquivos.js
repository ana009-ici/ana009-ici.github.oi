// Tipos de arquivo aceitos como evidência: mídia, documentos, projetos compactados e arquivos de código.
export const COMPACTADOS = [".zip", ".rar", ".7z", ".tar", ".gz", ".tgz"];
export const CODIGO = [
  ".js", ".jsx", ".ts", ".tsx", ".mjs", ".cjs", ".json", ".html", ".htm", ".css", ".scss", ".sass", ".less", ".vue", ".svelte",
  ".py", ".ipynb", ".java", ".kt", ".c", ".h", ".cpp", ".hpp", ".cc", ".cs", ".go", ".rs", ".php", ".rb", ".swift", ".dart",
  ".sh", ".bat", ".ps1", ".sql", ".r", ".m", ".lua", ".pl", ".asm", ".ino", ".sol",
  ".xml", ".yml", ".yaml", ".toml", ".ini", ".env.example", ".md", ".csv", ".log", ".gradle", ".properties",
  ".sln", ".csproj", ".vbproj", ".pas", ".vb", ".fig", ".drawio",
];
export const DOCUMENTOS = [".pdf", ".doc", ".docx", ".ppt", ".pptx", ".xls", ".xlsx", ".odt", ".txt", ".rtf"];
export const ACCEPT = ["image/*", "video/*", "audio/*", ...DOCUMENTOS, ...COMPACTADOS, ...CODIGO].join(",");
export const TAMANHO_MAX_MB = 20;
// Tipos aceitos por grupo de upload (seção 8 do SENAI): tudo, código, imagem, vídeo, documento
export const ACCEPT_POR_TIPO = {
  tudo: ACCEPT,
  codigo: [...COMPACTADOS, ...CODIGO, ".txt"].join(","),
  imagem: "image/*",
  video: "video/*",
  documento: [...DOCUMENTOS, ".md", ".csv"].join(","),
};
const ext = (n = "") => { const i = n.lastIndexOf("."); return i < 0 ? "" : n.slice(i).toLowerCase(); };
export const ehCodigo = (nome) => CODIGO.includes(ext(nome)) || COMPACTADOS.includes(ext(nome));
// O Storage rejeita certos caracteres no caminho (acentos, colchetes, espaços...); o título original é preservado à parte
export const nomeSeguro = (nome) => nome.normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Za-z0-9._-]+/g, "_").replace(/^\.+/, "") || "arquivo";
