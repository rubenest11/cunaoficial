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
    const venueId = url.searchParams.get('id')

    switch (req.method) {
      case 'GET':
        // Obtener todas las sedes o una específica
        let query = supabaseClient.from('venues').select('*')
        
        if (venueId) {
          query = query.eq('id', venueId).single()
        } else {
          query = query.order('name', { ascending: true })
        }

        const { data: venues, error: getError } = await query

        if (getError) throw getError

        return new Response(
          JSON.stringify({ success: true, data: venues }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'POST':
        // Crear nueva sede
        const createData = await req.json()
        
        const { data: newVenue, error: createError } = await supabaseClient
          .from('venues')
          .insert([{
            name: createData.name,
            address: createData.address,
            description: createData.description,
            schedule: createData.schedule,
            image_url: createData.image_url
          }])
          .select()
          .single()

        if (createError) throw createError

        return new Response(
          JSON.stringify({ success: true, data: newVenue, message: 'Sede creada exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 201 
          }
        )

      case 'PUT':
        // Actualizar sede existente
        if (!venueId) {
          return new Response(
            JSON.stringify({ error: 'ID de la sede requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const updateData = await req.json()
        
        const { data: updatedVenue, error: updateError } = await supabaseClient
          .from('venues')
          .update({
            name: updateData.name,
            address: updateData.address,
            description: updateData.description,
            schedule: updateData.schedule,
            image_url: updateData.image_url,
            updated_at: new Date().toISOString()
          })
          .eq('id', venueId)
          .select()
          .single()

        if (updateError) throw updateError

        return new Response(
          JSON.stringify({ success: true, data: updatedVenue, message: 'Sede actualizada exitosamente' }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'DELETE':
        // Eliminar sede
        if (!venueId) {
          return new Response(
            JSON.stringify({ error: 'ID de la sede requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const { error: deleteError } = await supabaseClient
          .from('venues')
          .delete()
          .eq('id', venueId)

        if (deleteError) throw deleteError

        return new Response(
          JSON.stringify({ success: true, message: 'Sede eliminada exitosamente' }),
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