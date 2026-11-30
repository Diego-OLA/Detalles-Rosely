import { notFound } from "next/navigation";
import ArregloCard from "@/components/ArregloCard";
import { getArreglosById, getArreglosConFlores, getFlores } from "@/lib/queries";
import Hero from "@/components/Hero";
import { createClient } from "@/utils/supabase/server";
import { ArregloVista } from "@/types/arreglo";

type Props = {
  params: Promise<{ id: string }>;
};

export const revalidate = 60;

export async function generateStaticParams() {
  const arreglos = await getArreglosConFlores();

  if (!arreglos) return [];

  return arreglos.map((a: ArregloVista) => {
    const id = a.arreglo_id ?? a.id;
    return { id: String(id) };
  });
}

export default async function ArregloDetallePage({ params }: Props) {
  const { id } = await params;
  const [arreglo, supabase] = await Promise.all([
    getArreglosById(Number(id)),
    createClient(),
  ]);
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const flores = user ? await getFlores() : [];

  if (!arreglo) {
    notFound();
  }

  return (
    <>
      <Hero user={user ?? undefined} />
      <div className="min-h-screen bg-rose-100 py-10 px-4">
        <div className="max-w-7xl py-20">
          
           
          <ArregloCard
            arreglo={arreglo}
            key={arreglo.arreglo_id ?? arreglo.id}
            flores={flores}
            puedeEditar={Boolean(user)}
          />

         <div className="h-full">
         
        </div>
        </div>
      </div>
    </>
  );
}