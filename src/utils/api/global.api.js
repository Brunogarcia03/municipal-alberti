import axios from "axios";

const baseURL = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api`;

const axiosClient = axios.create({
  baseURL,
  timeout: 10000,
});

// ✅ Utilidad para manejar errores de Axios
const handleError = (error, message) => {
  if (axios.isAxiosError(error)) {
    console.error(`${message}:`, {
      url: error.config?.url,
      status: error.response?.status,
      data: error.response?.data,
    });
  } else {
    console.error(`${message}:`, error);
  }
};

// ✅ fetch nativo para el servidor: usa la Data Cache de Next (revalidate)
// y no arrastra axios al bundle del cliente.
const fetchStrapi = async (path, { revalidate = 60 } = {}) => {
  const res = await fetch(`${baseURL}${path}`, { next: { revalidate } });
  if (!res.ok) {
    throw new Error(`Strapi respondió ${res.status} en ${path}`);
  }
  return res.json();
};

// ----------------- Noticias -----------------
export const getAllNews = async (page = 1) => {
  try {
    const res = await axiosClient.get(
      `/noticias?populate=*&sort=createdAt:desc&pagination[page]=${page}&pagination[pageSize]=8`,
    );
    return {
      data: res.data.data,
      pagination: res.data.meta.pagination,
    };
  } catch (error) {
    handleError(error, "Error al obtener noticias paginadas");
    return { data: [], pagination: { page: 1, pageCount: 1 } };
  }
};

export const getLastNews = async (excludeSlug) => {
  const query = new URLSearchParams({
    populate: "*",
    sort: "createdAt:desc",
    "pagination[page]": "1",
    "pagination[pageSize]": "3",
  });

  if (excludeSlug) {
    query.append("filters[slug][$ne]", excludeSlug);
  }

  try {
    const data = await fetchStrapi(`/noticias?${query.toString()}`);
    return { data: Array.isArray(data?.data) ? data.data : [] };
  } catch (error) {
    handleError(error, "Error al obtener últimas noticias");
    return { data: [] };
  }
};

export const getAllNewsByCategory = async (page = 1, categoryId) => {
  if (!categoryId) {
    console.warn("⚠️ No se proporcionó categoryId en getAllNewsByCategory");
    return { data: [], pagination: { page: 1, pageCount: 1 } };
  }

  try {
    const res = await axiosClient.get(
      `/noticias?populate=*&pagination[page]=${page}&pagination[pageSize]=8&filters[categoria][id][$eq]=${categoryId}&sort=createdAt:desc`,
    );

    return {
      data: res.data.data,
      pagination: res.data.meta.pagination,
    };
  } catch (error) {
    handleError(error, "Error al obtener noticias por categoría");
    return { data: [], pagination: { page: 1, pageCount: 1 } };
  }
};

// ----------------- Categorías -----------------
export const getAllCategories = async () => {
  try {
    const res = await axiosClient.get("/categorias");
    return res.data.data;
  } catch (error) {
    handleError(error, "Error al obtener categorías");
    return [];
  }
};

// ----------------- Una noticia -----------------
export const getOneNews = async (slug) => {
  if (!slug) {
    console.warn("⚠️ No se proporcionó slug en getOneNews");
    return [];
  }

  try {
    // fetch (no axios): Next deduplica la llamada entre generateMetadata y la página.
    const data = await fetchStrapi(
      `/noticias?populate=*&filters[slug][$eq]=${encodeURIComponent(slug)}`,
    );
    return Array.isArray(data?.data) ? data.data : [];
  } catch (error) {
    handleError(error, `Error al obtener noticia con slug: ${slug}`);
    // Se relanza: un backend caído debe dar 500, no un 404 ("no existe").
    throw error;
  }
};

// ----------------- Funcionarios -----------------
export const getAllOfficials = async () => {
  try {
    const res = await axiosClient.get(
      "/funcionarios?populate=imagen&populate=declaracion_jurada.archivo",
    );
    return { data: res.data.data, meta: res.data.meta };
  } catch (error) {
    handleError(error, "Error al obtener funcionarios");
    return { data: [], meta: {} };
  }
};

// ----------------- Documentos del boletín -----------------
// Strapi pagina de a 25 por defecto: sin esto solo se veían los primeros 25
// documentos y el buscador / filtro por año trabajaba sobre esos 25.
//   { all: true } -> trae todas las páginas (para las páginas de cada sección)
//   { limit: n }  -> solo los n más recientes (para los sliders de /boletin)
const DOCS_PAGE_SIZE = 100; // maxLimit por defecto de Strapi

const getDocuments = async (collection, { all = false, limit = 25 } = {}) => {
  const url = (page, pageSize) =>
    `/${collection}?populate=*&sort=fecha:desc&pagination[page]=${page}&pagination[pageSize]=${pageSize}`;

  try {
    if (!all) {
      const res = await fetchStrapi(url(1, limit));
      return { data: res?.data ?? [], meta: res?.meta ?? {} };
    }

    const first = await fetchStrapi(url(1, DOCS_PAGE_SIZE));
    const pageCount = first?.meta?.pagination?.pageCount ?? 1;

    const rest = await Promise.all(
      Array.from({ length: pageCount - 1 }, (_, i) =>
        fetchStrapi(url(i + 2, DOCS_PAGE_SIZE)),
      ),
    );

    return {
      data: [first, ...rest].flatMap((res) => res?.data ?? []),
      meta: first?.meta ?? {},
    };
  } catch (error) {
    handleError(error, `Error al obtener ${collection}`);
    return { data: [], meta: { pagination: {} } };
  }
};

export const getAllDDJJ = (options) =>
  getDocuments("declaraciones-juradas", options);

export const getAllOrdinances = (options) =>
  getDocuments("ordenanzas", options);

export const getAllDecrees = (options) => getDocuments("decretos", options);

// ----------------- Publicaciones -----------------
export const getAllPublication = async (start = 0) => {
  try {
    const res = await fetch(
      `${baseURL}/publicacion-de-leys?pagination[start]=${start}&pagination[limit]=${
        start === 0 ? 3 : 2
      }&sort=fecha:desc&populate=*`,
      {
        next: { revalidate: 60 },
      },
    );
    const data = await res.json();
    return data.data;
  } catch (error) {
    handleError(error, "Error al obtener publicaciones");
    return [];
  }
};

// ----------------- Patrimonios -----------------
export const getAllHeritage = async () => {
  try {
    const res = await fetch(`${baseURL}/patrimonios?populate=*`, {
      next: { revalidate: 60 },
    });
    return await res.json();
  } catch (error) {
    handleError(error, "Error al obtener ordenanzas");
    return { data: [], meta: { pagination: {} } };
  }
};

// ----------------- Transparencia -----------------
export const getAllTransparency = async () => {
  try {
    const res = await fetch(
      `https://strapi-production-4f4b.up.railway.app/api/transparencias?populate[0]=presupuesto&populate[1]=stock_deuda.primer_trimestre&populate[2]=stock_deuda.segundo_trimestre&populate[3]=stock_deuda.tercer_trimestre&populate[4]=stock_deuda.total&populate[5]=gastos_finalidad_funcion.primer_trimestre&populate[6]=gastos_finalidad_funcion.segundo_trimestre&populate[7]=gastos_finalidad_funcion.tercer_trimestre&populate[8]=gastos_finalidad_funcion.total&populate[9]=ejecucion_presupuestaria.primer_trimestre&populate[10]=ejecucion_presupuestaria.segundo_trimestre&populate[11]=ejecucion_presupuestaria.tercer_trimestre&populate[12]=ejecucion_presupuestaria.total&populate[13]=situacion_economico_financiera.primer_trimestre&populate[14]=situacion_economico_financiera.segundo_trimestre&populate[15]=situacion_economico_financiera.tercer_trimestre&populate[16]=situacion_economico_financiera.total`,
      {
        next: { revalidate: 60 },
      },
    );
    const data = await res.json();
    return data.data;
  } catch (error) {
    handleError(error, "Error al obtener transparencia");
    return [];
  }
};

// ----------------- Imagenes Hero -----------------
export const getAllHeroImage = async () => {
  try {
    const data = await fetchStrapi("/imagenes-hero?populate=*");
    return Array.isArray(data?.data) ? data.data : [];
  } catch (error) {
    handleError(error, "Error al obtener imagenes de hero");
    return [];
  }
};

// ----------------- Redes sociales -----------------
export const getRedes = async () => {
  try {
    const data = await fetchStrapi("/red-social", { revalidate: 3600 });
    return data?.data ?? null;
  } catch (error) {
    console.error(error, "Error al obtener redes sociales");
    return null;
  }
};

// ----------------- Publicidad -----------------
export const getPublicidad = async () => {
  try {
    const data = await fetchStrapi("/publicidad?populate=*");
    return data?.data ?? null;
  } catch (error) {
    console.error(error, "Error al obtener publicidad");
    return null;
  }
};
