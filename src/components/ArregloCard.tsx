"use client";
import { useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faWhatsapp } from "@fortawesome/free-brands-svg-icons";
import { editarArreglo } from "@/app/actions";
import { ArregloVista } from "@/types/arreglo";
import { Flor } from "@/types/flor";

interface ArregloCardProps {
  arreglo: ArregloVista;
  flores: Flor[];
  puedeEditar: boolean;
  detailsHref?: string;
}

export default function ArregloCard({
  arreglo,
  flores,
  puedeEditar,
  detailsHref,
}: ArregloCardProps) {
  const [editando, setEditando] = useState(false);
  const [errorEdicion, setErrorEdicion] = useState("");
  const [guardando, startTransition] = useTransition();
  const router = useRouter();
  const floresSeleccionadas = new Set(
    (arreglo.flores ?? []).map((flor) => Number(flor.id))
  );

  const guardarCambios = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setErrorEdicion("");

    startTransition(async () => {
      try {
        const resultado = await editarArreglo(Number(arreglo.arreglo_id), formData);

        if (resultado.changed) {
          router.refresh();
        }

        if (resultado.success) {
          setEditando(false);
        } else {
          setErrorEdicion(resultado.error ?? "No se pudo actualizar el arreglo.");
        }
      } catch (error) {
        console.error("Error al enviar la edición del arreglo:", error);
        setErrorEdicion("Ocurrió un error al guardar. Inténtalo de nuevo.");
      }
    });
  };

  const contenido = (
    <>
      {arreglo.imagen_url && (
        <div className="relative mb-3 h-78 w-75 overflow-hidden rounded-sm">
          <Image
            src={arreglo.imagen_url}
            alt={arreglo.descripcion || "Imagen del arreglo"}
            fill
            className="object-cover"
            sizes="(max-width:769px) 20vw, (max-width: 1200px) 50vw, 33vw"
          />
        </div>
      )}
      <h3 className="text-lg font-bold">{arreglo.descripcion}</h3>
      <div>
        {(arreglo.flores ?? []).map((flor) => (
          <span
            key={flor.id}
            className="m-1 inline-block w-25 rounded bg-rose-400 p-1 text-sm font-black text-white"
          >
            {flor.nombre}
          </span>
        ))}
      </div>
    </>
  );

  return (
    <motion.div
      className="flex w-full justify-center"
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: "easeOut", delay: 0.5 }}
      viewport={{ once: false }}
    >
      <div className="animate-fade-in-up m-1 flex w-1/2 justify-center bg-red-100">
        <div className="w-auto rounded-lg bg-red-100 p-4 shadow-md shadow-red-600">
          {detailsHref ? (
            <Link href={detailsHref} className="block">
              {contenido}
            </Link>
          ) : (
            contenido
          )}

          <div className="mt-4.5 flex items-center justify-between">
            <a
              href="https://wa.me/50370073010"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Contactar por WhatsApp"
            >
              <FontAwesomeIcon
                icon={faWhatsapp}
                style={{ color: "rgb(241, 13, 195)", fontSize: "30px" }}
              />
            </a>
            <span className="text-5xl font-bold text-rose-500">
              ${arreglo.precio}
            </span>
          </div>

          {puedeEditar && (
            <button
              type="button"
              className="mt-3 rounded bg-rose-500 px-3 py-2 font-semibold text-white hover:bg-rose-600"
              onClick={() => {
                setErrorEdicion("");
                setEditando((actual) => !actual);
              }}
            >
              {editando ? "Cerrar edición" : "Editar arreglo"}
            </button>
          )}

          {editando && puedeEditar && (
            <form className="mt-3 flex flex-col gap-2" onSubmit={guardarCambios}>
              <label className="flex flex-col gap-1">
                Descripción
                <input
                  className="rounded border border-rose-300 p-2"
                  name="descripcion"
                  type="text"
                  defaultValue={arreglo.descripcion}
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                Precio
                <input
                  className="rounded border border-rose-300 p-2"
                  name="precio"
                  type="number"
                  min={5}
                  max={100}
                  step="any"
                  defaultValue={arreglo.precio}
                  required
                />
              </label>
              <label className="flex flex-col gap-1">
                URL de imagen
                <input
                  className="rounded border border-rose-300 p-2"
                  name="imgUrl"
                  type="url"
                  defaultValue={arreglo.imagen_url ?? ""}
                  required
                />
              </label>
              <fieldset className="flex h-40 min-h-0 flex-col gap-1 overflow-y-auto rounded border border-rose-300 bg-white p-2">
                <legend className="font-semibold">Flores</legend>
                {flores.map((flor) => (
                  <label key={flor.id} className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      name="floresId"
                      value={flor.id}
                      defaultChecked={floresSeleccionadas.has(flor.id)}
                    />
                    {flor.nombre}
                  </label>
                ))}
              </fieldset>

              {errorEdicion && (
                <p className="text-sm text-red-700" role="alert">
                  {errorEdicion}
                </p>
              )}
              <button
                type="submit"
                disabled={guardando}
                className="rounded bg-rose-500 px-3 py-2 font-semibold text-white disabled:opacity-50"
              >
                {guardando ? "Guardando..." : "Guardar cambios"}
              </button>
            </form>
          )}
        </div>
      </div>
    </motion.div>
  );
}