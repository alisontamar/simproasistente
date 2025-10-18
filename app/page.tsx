"use client"

import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { BookOpen, Calculator, TrendingUp, Settings, Lightbulb, Users, Target } from "lucide-react"
import InstructivoSection from "@/components/instructivo-section"
import CalculadoraDecisiones from "@/components/calculadora-decisiones"
import AnalisisEficiencia from "@/components/analisis-eficiencia"
import PlanificadorPeriodos from "@/components/planificador-periodos"
import ConsejosOptimizacion from "@/components/consejos-optimizacion"
import GestionOperarios from "@/components/gestion-operarios"
import EficienciaVsEstandar from "@/components/eficiencia-vs-estandar"

export default function SimproAssistant() {
  const [activeTab, setActiveTab] = useState("instructivo")

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">LABSAG SIMPRO ASISTENTE</h1>
          <p className="text-xl text-gray-600 mb-6">
            Tu guía completa para dominar el simulador de SIMPRO Gerencia de Operaciones
          </p>
         
        </div>

       <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList
            className="
              flex sm:grid sm:grid-cols-3 md:grid-cols-4 
              gap-2 sm:gap-4 mb-8
              overflow-x-auto scrollbar-hide
              bg-gray-100 dark:bg-gray-800 rounded-xl p-2
            "
          >
            <TabsTrigger
              value="instructivo"
              className="
                flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-lg
                text-sm sm:text-base font-medium transition-all
                hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-900/40
                data-[state=active]:bg-blue-600 data-[state=active]:text-white
                focus-visible:ring-2 focus-visible:ring-blue-500
              "
            >
              <BookOpen className="w-4 h-4" />
              <span>Instructivo</span>
            </TabsTrigger>

            <TabsTrigger
              value="operarios"
              className="
                flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-lg
                text-sm sm:text-base font-medium transition-all
                hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-900/40
                data-[state=active]:bg-blue-600 data-[state=active]:text-white
                focus-visible:ring-2 focus-visible:ring-blue-500
              "
            >
              <Users className="w-4 h-4" />
              <span>Operarios</span>
            </TabsTrigger>

            <TabsTrigger
              value="consejos"
              className="
                flex items-center gap-2 px-3 sm:px-4 py-2 sm:py-3 rounded-lg
                text-sm sm:text-base font-medium transition-all
                hover:bg-blue-100 hover:text-blue-700 dark:hover:bg-blue-900/40
                data-[state=active]:bg-blue-600 data-[state=active]:text-white
                focus-visible:ring-2 focus-visible:ring-blue-500
              "
            >
              <Lightbulb className="w-4 h-4" />
              <span>Consejos</span>
            </TabsTrigger>
          </TabsList>

          {/* Contenido de las pestañas con animación */}
          <div className="transition-all duration-300">
            <TabsContent value="instructivo" className="animate-fadeIn">
              <InstructivoSection />
            </TabsContent>

            <TabsContent value="analisis" className="animate-fadeIn">
              <AnalisisEficiencia />
            </TabsContent>

            <TabsContent value="operarios" className="animate-fadeIn">
              <GestionOperarios />
            </TabsContent>

            <TabsContent value="consejos" className="animate-fadeIn">
              <ConsejosOptimizacion />
            </TabsContent>
          </div>
        </Tabs>

        {/* Footer */}
        <div className="mt-12 text-center text-gray-500 text-sm">
          <p>© 2025 SIMPRO Asistente - Herramienta no oficial para LABSAG SIMPRO</p>
          <p className="mt-2">Basado en el Manual del Usuario Básico de MICHELSEN LABSAG LTD.</p>
        </div>
      </div>
    </div>
  )
}
