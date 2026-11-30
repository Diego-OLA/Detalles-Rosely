// app/actions.ts
'use server';
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import {
  actualizarArreglo as actualizarArregloQuery,
  guardarArreglo,
  guardarArregloFlores,
} from "@/lib/queries";
import { createClient } from '@/utils/supabase/server'

export type EstadoFormulario = {
  error?: string;
  mensaje?: string;
};

export type ResultadoEdicionArreglo = {
  success: boolean;
  changed: boolean;
  error?: string;
};

export async function editarArreglo(
  arregloId: number,
  formData: FormData
): Promise<ResultadoEdicionArreglo> {
  if (!Number.isInteger(arregloId) || arregloId <= 0) {
    return {
      success: false,
      changed: false,
      error: "El identificador del arreglo no es válido.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    if (authError) {
      console.error("Error al verificar la sesión:", authError);
    }
    return {
      success: false,
      changed: false,
      error: "Debes iniciar sesión para editar arreglos.",
    };
  }

  const descripcion = String(formData.get("descripcion") ?? "").trim();
  const precioRaw = String(formData.get("precio") ?? "");
  const precio = Number(precioRaw);
  const imagenUrl = String(formData.get("imgUrl") ?? "").trim();
  const floresRaw = formData.getAll("floresId");
  const flores = floresRaw.map((value) =>
    typeof value === "string" ? Number(value) : Number.NaN
  );

  if (
    !descripcion ||
    !imagenUrl ||
    !precioRaw ||
    !Number.isFinite(precio) ||
    precio < 5 ||
    precio > 100
  ) {
    return {
      success: false,
      changed: false,
      error: "Completa la descripción, la imagen y un precio entre 5 y 100.",
    };
  }

  if (flores.some((id) => !Number.isInteger(id) || id <= 0)) {
    return {
      success: false,
      changed: false,
      error: "La selección de flores no es válida.",
    };
  }

  const resultado = await actualizarArregloQuery(supabase, {
    id: arregloId,
    descripcion,
    precio,
    imagen_url: imagenUrl,
    flores: [...new Set(flores)],
  });

  if (resultado.changed) {
    revalidatePath("/", "layout");
  }

  return resultado;
}

export async function loginConEmail(email: string, password: string) {
  const supabase = await createClient()

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  })

  if (error) {
    console.error('Error al iniciar sesión:', error.message)
    return null
  }

  return data // Contiene { user, session }
}
export async function Login(formData:FormData){

    const data = {
        email: formData.get("email") as string,
        password: formData.get("pass") as string
    }

    const res = await loginConEmail(data.email,data.password)
    console.log(res)
    if (res === null) {
        
    redirect(`/login?error=${encodeURIComponent('error')}`)
  }

  revalidatePath('/', 'layout')
  redirect('/')
}


export async function signout() {
  
    const sup = await createClient()
    const {error} = await sup.auth.signOut();

    if (error){
         console.error('Error al cerrar sesión:', error.message);
        return;
    }

    
    revalidatePath('/', 'layout')
    redirect('/sign-in')
}

export async function nuevoArreglo(formData: FormData) {
 // const arregloId = formData.get('arregloId');
 
  const descripcionArreglo = formData.get('descripcion');
  const floresId = formData.getAll('floresId').map((value)=> Number(value));
  console.log("esto es floresId ",floresId )
  const imgUrl = formData.get('imgUrl');
  const precio = Number(formData.get("precio"))

  console.log(precio)

  const res = await guardarArreglo({
    "descripcion":String(descripcionArreglo),
    "precio": precio,
    "imagen_url": String(imgUrl)
  })

 console.log(res)
  if (res){
    const arrId = res[0].id
    const arrConFloresRes = await guardarArregloFlores({
        "arreglo_id":arrId? arrId : 0,
        "flores" : floresId
    })
     revalidatePath("/", "layout");
  }

 
}