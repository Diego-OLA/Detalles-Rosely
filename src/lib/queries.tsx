import { cache } from "react";
import { supabase } from "./supabase";
import { Arreglo, ArregloFlores } from "@/types/arreglo";
import { loginForm } from "@/types/auth";
import type { SupabaseClient } from "@supabase/supabase-js";

export interface ArregloEdicion {
  id: number;
  descripcion: string;
  precio: number;
  imagen_url: string;
  flores: number[];
}

export type ResultadoActualizarArreglo = {
  success: boolean;
  changed: boolean;
  error?: string;
};

export async function getFlores()  {
  const { data, error } = await supabase
    .from('flores')
    .select('*')
  
  if (error) {
    console.error('Error al obtener flores:', error)
    return []
  }

  console.log(data)

  return data
}
export async function getFloresBySlug(slug: string) {
  const { data, error } = await supabase
    .from('flores')
    .select('*')
    .eq('slug', slug)
    .maybeSingle()

  if (error) {
    console.error('Error al obtener la flor:', error)
    return null
  }

  return data
}

export async function getArreglosByFlorId(florId: string | number) {
  const { data, error } = await supabase
    .from('vista_arreglos_con_flores')
    .select('*')
    // Supabase permite filtrar si el array de JSON contiene un objeto con esa flor
    .contains('flores', JSON.stringify([{ id: florId }]));

  if (error) {
    console.error('Error al obtener arreglos desde la vista:', error);
    return [];
  }

  return data || [];
}

export async function getArreglosById(id: number) {
  const { data, error } = await supabase
    .from('vista_arreglos_con_flores')
    .select('*')
    .eq('arreglo_id',id)
    .maybeSingle()
  
  if (error) {
    console.error('Error al obtener arreglos', error)
    return 
  }

  return data
}


export async function getArreglosConFlores() {
  const { data, error } = await supabase
    .from('vista_arreglos_con_flores')
    .select('*')
  
  if (error) {
    console.error('Error al obtener arreglos con flores asociadas:', error)
    return []
  }
console.log(data)
  return data
}

export async function guardarArreglo(arreglo:Arreglo){
  const {data,error} = await supabase
  .from('arreglos')
  .insert({
    "descripcion":arreglo.descripcion,
    "precio":arreglo.precio,
    "imagen_url": arreglo.imagen_url
  })
  .select("*");


  if(error){
    console.error("Error al insertar arreglo: ", error)

  }
    return data as Arreglo[];
  
}



export async function guardarArregloFlores(arr:ArregloFlores){

  const arregloFlores =arr.flores.map((florId)=>({
    arreglo_id:arr.arreglo_id,
    flor_id:florId
  }))

  const {data,error} = await supabase
  .from('arreglo_flores')
  .insert(arregloFlores)
  .select("*")

  if(error){
    console.error("Error al relacionar arreglos con flores: ", error)

  }
  return data as ArregloFlores[]
}

export async function actualizarArreglo(
  client: SupabaseClient,
  arreglo: ArregloEdicion
): Promise<ResultadoActualizarArreglo> {
  const { data, error: arregloError } = await client
    .from("arreglos")
    .update({
      descripcion: arreglo.descripcion,
      precio: arreglo.precio,
      imagen_url: arreglo.imagen_url,
    })
    .eq("id", arreglo.id)
    .select("id")
    .maybeSingle();

  if (arregloError) {
    console.error("Error al actualizar arreglo:", arregloError);
    return {
      success: false,
      changed: false,
      error: "No se pudieron guardar los datos del arreglo.",
    };
  }
  console.log(arreglo)
  if (!data) {
    return {
      success: false,
      changed: false,
      error: "No se encontró el arreglo para editar.",
    };
  }

  const { data: relacionesActuales, error: relacionesError } = await client
    .from("arreglo_flores")
    .select("flor_id")
    .eq("arreglo_id", arreglo.id);

  if (relacionesError) {
    console.error("Error al consultar flores del arreglo:", relacionesError);
    return {
      success: false,
      changed: true,
      error: "Se guardaron los datos, pero no se pudieron actualizar las flores.",
    };
  }

  const floresActuales = new Set(
    (relacionesActuales ?? []).map((relacion) => Number(relacion.flor_id))
  );
  const floresDeseadas = new Set(arreglo.flores);
  const floresAgregar = arreglo.flores.filter((id) => !floresActuales.has(id));
  const floresQuitar = [...floresActuales].filter((id) => !floresDeseadas.has(id));

  if (floresAgregar.length > 0) {
    const { error: insertarError } = await client.from("arreglo_flores").insert(
      floresAgregar.map((florId) => ({
        arreglo_id: arreglo.id,
        flor_id: florId,
      }))
    );

    if (insertarError) {
      console.error("Error al agregar flores al arreglo:", insertarError);
      return {
        success: false,
        changed: true,
        error: "Se guardaron los datos, pero no se pudieron actualizar las flores.",
      };
    }
  }

  if (floresQuitar.length > 0) {
    const { error: eliminarError } = await client
      .from("arreglo_flores")
      .delete()
      .eq("arreglo_id", arreglo.id)
      .in("flor_id", floresQuitar);

    if (eliminarError) {
      console.error("Error al quitar flores del arreglo:", eliminarError);
      return {
        success: false,
        changed: true,
        error: "Se guardaron los datos, pero no se pudieron actualizar las flores.",
      };
    }
  }

  return { success: true, changed: true };
}
