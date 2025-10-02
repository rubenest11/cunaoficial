import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Método no permitido' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 405 
      }
    )
  }

  try {
    // Verificar token de autorización
    const authHeader = req.headers.get('Authorization')
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return new Response(
        JSON.stringify({ error: 'Token de autorización requerido' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401 
        }
      )
    }

    const token = authHeader.replace('Bearer ', '')
    try {
      const decoded = JSON.parse(atob(token))
      if (decoded.expires < Date.now()) {
        throw new Error('Token expirado')
      }
    } catch {
      return new Response(
        JSON.stringify({ error: 'Token inválido' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 401 
        }
      )
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    const { fileName, fileData, contentType } = await req.json()

    if (!fileName || !fileData || !contentType) {
      return new Response(
        JSON.stringify({ error: 'Datos de archivo incompletos' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      )
    }

    // Verificar y crear bucket si no existe
    const { data: buckets, error: bucketsError } = await supabaseClient.storage.listBuckets()
    
    if (!bucketsError) {
      const bucketExists = buckets.some(bucket => bucket.name === 'tournament-images')
      
      if (!bucketExists) {
        const { error: createBucketError } = await supabaseClient.storage.createBucket('tournament-images', {
          public: true,
          fileSizeLimit: 5242880, // 5MB
          allowedMimeTypes: ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
        })
        
        if (createBucketError) {
          console.error('Error creating bucket:', createBucketError)
        }
      }
    }

    // Convertir base64 a Uint8Array
    const binaryString = atob(fileData)
    const bytes = new Uint8Array(binaryString.length)
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i)
    }

    // Subir archivo a Supabase Storage
    const { data, error } = await supabaseClient.storage
      .from('tournament-images')
      .upload(fileName, bytes, {
        contentType: contentType,
        upsert: true
      })

    if (error) {
      console.error('Storage error:', error)
      throw new Error(`Error al subir archivo: ${error.message}`)
    }

    // Obtener URL pública
    const { data: publicUrlData } = supabaseClient.storage
      .from('tournament-images')
      .getPublicUrl(fileName)

    return new Response(
      JSON.stringify({ 
        success: true, 
        publicUrl: publicUrlData.publicUrl,
        message: 'Imagen subida exitosamente'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )

  } catch (error) {
    console.error('Upload error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message || 'Error interno del servidor'
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})