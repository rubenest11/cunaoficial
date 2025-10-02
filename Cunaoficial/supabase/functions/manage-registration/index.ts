import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'PUT, DELETE, OPTIONS'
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

    const url = new URL(req.url)
    const registrationId = url.searchParams.get('id')

    if (!registrationId) {
      return new Response(
        JSON.stringify({ error: 'ID del registro requerido' }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          status: 400 
        }
      )
    }

    switch (req.method) {
      case 'PUT':
        // Actualizar estado del registro
        const updateData = await req.json()
        
        if (!updateData.estado) {
          return new Response(
            JSON.stringify({ error: 'Estado requerido' }),
            { 
              headers: { ...corsHeaders, 'Content-Type': 'application/json' },
              status: 400 
            }
          )
        }

        const { data: updatedRegistration, error: updateError } = await supabaseClient
          .from('tournament_registrations')
          .update({
            estado: updateData.estado,
            updated_at: new Date().toISOString()
          })
          .eq('id', registrationId)
          .select()
          .single()

        if (updateError) throw updateError

        return new Response(
          JSON.stringify({ 
            success: true, 
            data: updatedRegistration, 
            message: `Estado actualizado a ${updateData.estado} exitosamente` 
          }),
          { 
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
            status: 200 
          }
        )

      case 'DELETE':
        // Eliminar registro
        const { error: deleteError } = await supabaseClient
          .from('tournament_registrations')
          .delete()
          .eq('id', registrationId)

        if (deleteError) throw deleteError

        return new Response(
          JSON.stringify({ 
            success: true, 
            message: 'Registro eliminado exitosamente' 
          }),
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
      JSON.stringify({ 
        success: false, 
        error: error.message 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500 
      }
    )
  }
})