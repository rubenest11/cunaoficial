import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS'
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Verificar token de autorización para operaciones que no sean GET
    if (req.method !== 'GET') {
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
    }

    const url = new URL(req.url)
    const sponsorId = url.searchParams.get('id')
    const isPublic = url.searchParams.get('public') === 'true'

    switch (req.method) {
      case 'GET':
        // Obtener todos los patrocinadores o uno específico
        let query = supabaseClient
          .from('sponsors')
          .select('*')
        
        if (sponsorId) {
          query = query.eq('id', sponsorId).single()
        } else {
          // Solo mostrar patrocinadores activos en la vista pública
          if (isPublic) {
            query = query.eq('active', true)
          }
          query = query.order('display_order', { ascending: true })
        }

        const { data: sponsors, error: getError } = await query

        if (getError) throw getError

        return new Response(
          JSON.stringify({ success: true, data: sponsors }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'POST':
        // Crear nuevo patrocinador
        const createData = await req.json()
        
        const { data: newSponsor, error: createError } = await supabaseClient
          .from('sponsors')
          .insert([{
            name: createData.name,
            logo_url: createData.logo_url || null,
            description: createData.description || null,
            website_url: createData.website_url || null,
            active: createData.active !== undefined ? createData.active : true,
            display_order: createData.display_order || 0
          }])
          .select()
          .single()

        if (createError) throw createError

        return new Response(
          JSON.stringify({ success: true, data: newSponsor, message: 'Patrocinador creado exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 201 
          }
        )

      case 'PUT':
        // Actualizar patrocinador existente
        if (!sponsorId) {
          return new Response(
            JSON.stringify({ error: 'ID del patrocinador requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const updateData = await req.json()
        
        const { data: updatedSponsor, error: updateError } = await supabaseClient
          .from('sponsors')
          .update({
            name: updateData.name,
            logo_url: updateData.logo_url,
            description: updateData.description,
            website_url: updateData.website_url,
            active: updateData.active !== undefined ? updateData.active : true,
            display_order: updateData.display_order || 0,
            updated_at: new Date().toISOString()
          })
          .eq('id', sponsorId)
          .select()
          .single()

        if (updateError) throw updateError

        return new Response(
          JSON.stringify({ success: true, data: updatedSponsor, message: 'Patrocinador actualizado exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'DELETE':
        // Eliminar patrocinador
        if (!sponsorId) {
          return new Response(
            JSON.stringify({ error: 'ID del patrocinador requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const { error: deleteError } = await supabaseClient
          .from('sponsors')
          .delete()
          .eq('id', sponsorId)

        if (deleteError) throw deleteError

        return new Response(
          JSON.stringify({ success: true, message: 'Patrocinador eliminado exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      default:
        return new Response(
          JSON.stringify({ error: 'Método no permitido' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 405 
          }
        )
    }
  } catch (error) {
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})