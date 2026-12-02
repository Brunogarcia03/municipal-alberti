"use client";

import React, { useEffect, useRef, useState } from "react";
import CategoriesButtons from "@/components/ui/CategoriesButtons";
import Article from "@/components/ui/Article";
import Button from "@/components/ui/Button";
import { getAllNews, getAllNewsByCategory } from "@/utils/api/global.api";

const FilterProvider = ({
  news = [],
  categories = [],
  initialPageCount = 1,
}) => {
  const [selected, setSelected] = useState(0);
  const [indexPag, setIndexPag] = useState(1);
  const [newsPag, setNewsPag] = useState(news);
  const [pageCount, setPageCount] = useState(initialPageCount);
  // La página 1 de "Todos" ya viene del servidor: no se vuelve a pedir al montar.
  const skipInitialFetch = useRef(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const hash = window.location.hash.replace("#", "");

      if (hash) {
        const categoria = categories.find((c) => c.slug === hash);
        if (categoria) {
          setSelected(categoria.id);
        }
      }
    }
  }, [categories]);

  useEffect(() => {
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false;
      if (selected === 0 && indexPag === 1) return;
    }

    // Si el usuario cambia de página/categoría antes de que llegue la
    // respuesta anterior, se descarta la vieja (evita pisar datos).
    let ignore = false;

    const fetchPaginatedNews = async () => {
      setLoading(true);
      const { data, pagination } =
        selected === 0
          ? await getAllNews(indexPag)
          : await getAllNewsByCategory(indexPag, selected);

      if (ignore) return;
      setNewsPag(data);
      setPageCount(pagination.pageCount);
      setLoading(false);
    };

    fetchPaginatedNews();

    return () => {
      ignore = true;
    };
  }, [indexPag, selected]);

  const handlePrevious = () => {
    setIndexPag((prev) => Math.max(prev - 1, 1));
  };

  const handleNext = () => {
    setIndexPag((prev) => Math.min(prev + 1, pageCount));
  };

  return (
    <>
      <CategoriesButtons
        categories={categories}
        selected={selected}
        setSelected={setSelected}
        setIndexPag={setIndexPag}
        loading={loading}
      />
      <div className="mt-[1.56em] w-full h-[1px] bg-gray" />

      {loading ? (
        <p className="text-center py-10 text-gray text-lg">Cargando...</p>
      ) : (
        <div className="pt-[1.5em] px-[.3rem] sm:px-[5em] md:px-[1.75rem] grid grid-cols-1 auto-cols-fr">
          {newsPag.length > 0 ? (
            newsPag.map((n) => <Article key={n.documentId ?? n.id} news={n} />)
          ) : (
            <p className="text-center py-10 text-gray text-lg">
              No hay noticias en esta categoría.
            </p>
          )}
        </div>
      )}

      <div className="flex items-center justify-center gap-x-2 mt-[1.56em]">
        <Button
          className="rounded-md cursor-pointer px-3 py-2"
          onClick={handlePrevious}
          disabled={indexPag <= 1}
        >
          Anterior
        </Button>
        <span>
          {indexPag} / {pageCount}
        </span>
        <Button
          className="rounded-md cursor-pointer px-3 py-2"
          onClick={handleNext}
          disabled={indexPag >= pageCount}
        >
          Siguiente
        </Button>
      </div>
    </>
  );
};

export default FilterProvider;
