import { Flor } from "./flor";

export interface Arreglo{
    id?:number;
    descripcion:string;
    precio:number;
    imagen_url:string;
    tipos_flores?: ArregloFlores[];
}

export interface ArregloVista {
  arreglo_id: number | string;
  id?: number | string;
  descripcion: string;
  precio: number;
  imagen_url?: string | null;
  flores?: { id: number | string; nombre: string }[];
}

export interface ArregloFlores{
  id?:number;
  arreglo_id:number
  flores: number[]
}



export interface ArregloFlorRelacion {
  cantidad: number;
  flor: Flor;
}