"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { TrendingUp, Target, Award, AlertTriangle, Calculator } from "lucide-react"

interface PeriodoEficiencia {
  periodo: number
  produccionX: number
  produccionY: number
  produccionZ: number
  costosReales: number
  demandaX: number
  demandaY: number
  demandaZ: number
  rechazosX?: number
  rechazosY?: number
  rechazosZ?: number
}

export default function EficienciaVsEstandar() {
  const [periodos, setPeriodos] = useState<PeriodoEficiencia[]>([])
  const [nuevoPeriodo, setNuevoPeriodo] = useState<PeriodoEficiencia>({
    periodo: 1,
    produccionX: 0,
    produccionY: 0,
    produccionZ: 0,
    costosReales: 0,
    demandaX: 0,
    demandaY: 0,
    demandaZ: 0,
    rechazosX: 0,
    rechazosY: 0,
    rechazosZ: 0,
  })

  // Costos estándar según el manual SIMPRO
  const costosEstandar = { X: 2.5, Y: 3.5, Z: 4.5 }

  const agregarPeriodo = () => {
    setPeriodos([...periodos, { ...nuevoPeriodo }])
    setNuevoPeriodo({
      periodo: nuevoPeriodo.periodo + 1,
      produccionX: 0,
      produccionY: 0,
      produccionZ: 0,
      costosReales: 0,
      demandaX: 0,
      demandaY: 0,
      demandaZ: 0,
      rechazosX: 0,
      rechazosY: 0,
      rechazosZ: 0,
    })
  }

  // Cálculo de eficiencia vs estándar según manual SIMPRO
  const calcularEficienciaVsEstandar = (periodo: PeriodoEficiencia) => {
    // Total de costos estándares (incluyendo rechazos si los hay)
    const totalProduccionX = periodo.produccionX + (periodo.rechazosX || 0)
    const totalProduccionY = periodo.produccionY + (periodo.rechazosY || 0)
    const totalProduccionZ = periodo.produccionZ + (periodo.rechazosZ || 0)

    const costosEstandarTotal =
      totalProduccionX * costosEstandar.X + totalProduccionY * costosEstandar.Y + totalProduccionZ * costosEstandar.Z

    if (periodo.costosReales === 0 || costosEstandarTotal === 0) return 0

    // Fórmula oficial: (Costos Estándar / Costos Reales) × 100
    const eficiencia = (costosEstandarTotal / periodo.costosReales) * 100

    return eficiencia
  }

  // Cálculo de varianza por unidad según manual
  const calcularVarianzaPorUnidad = (periodo: PeriodoEficiencia) => {
    const totalUnidades =
      periodo.produccionX +
      periodo.produccionY +
      periodo.produccionZ +
      (periodo.rechazosX || 0) +
      (periodo.rechazosY || 0) +
      (periodo.rechazosZ || 0)

    if (totalUnidades === 0) return 0

    const totalProduccionX = periodo.produccionX + (periodo.rechazosX || 0)
    const totalProduccionY = periodo.produccionY + (periodo.rechazosY || 0)
    const totalProduccionZ = periodo.produccionZ + (periodo.rechazosZ || 0)

    const costosEstandarTotal =
      totalProduccionX * costosEstandar.X + totalProduccionY * costosEstandar.Y + totalProduccionZ * costosEstandar.Z

    const costoEstandarUnitario = costosEstandarTotal / totalUnidades
    const costoRealUnitario = periodo.costosReales / totalUnidades

    // Varianza = Costo Estándar por Unidad - Costo Real por Unidad
    return costoEstandarUnitario - costoRealUnitario
  }

  // Cálculo de cumplimiento de demanda
  const calcularCumplimientoDemanda = (periodo: PeriodoEficiencia) => {
    const totalDemanda = periodo.demandaX + periodo.demandaY + periodo.demandaZ
    const totalProduccionBuena = periodo.produccionX + periodo.produccionY + periodo.produccionZ

    if (totalDemanda === 0) return 100
    return Math.min(100, (totalProduccionBuena / totalDemanda) * 100)
  }

  // Preparar datos para el gráfico
  const datosGrafico = periodos.map((periodo) => ({
    periodo: periodo.periodo,
    eficiencia: calcularEficienciaVsEstandar(periodo),
    cumplimiento: calcularCumplimientoDemanda(periodo),
    varianza: calcularVarianzaPorUnidad(periodo),
    costoUnitarioReal: periodo.costosReales / (periodo.produccionX + periodo.produccionY + periodo.produccionZ || 1),
  }))

  // Calcular estadísticas acumuladas
  const eficienciaPromedio =
    datosGrafico.length > 0 ? datosGrafico.reduce((sum, p) => sum + p.eficiencia, 0) / datosGrafico.length : 0

  const cumplimientoPromedio =
    datosGrafico.length > 0 ? datosGrafico.reduce((sum, p) => sum + p.cumplimiento, 0) / datosGrafico.length : 0

  const varianzaPromedio =
    datosGrafico.length > 0 ? datosGrafico.reduce((sum, p) => sum + p.varianza, 0) / datosGrafico.length : 0

  const getEficienciaColor = (eficiencia: number) => {
    if (eficiencia >= 100) return "text-green-600"
    if (eficiencia >= 80) return "text-yellow-600"
    return "text-red-600"
  }

  const getEficienciaBadge = (eficiencia: number) => {
    if (eficiencia >= 100) return <Badge className="bg-green-500">Eficiente</Badge>
    if (eficiencia >= 80) return <Badge className="bg-yellow-500">Regular</Badge>
    return <Badge className="bg-red-500">Deficiente</Badge>
  }

  const getVarianzaColor = (varianza: number) => {
    if (varianza > 0) return "text-green-600"
    if (varianza < 0) return "text-red-600"
    return "text-gray-600"
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Eficiencia vs Estándar SIMPRO - Cálculos Oficiales
          </CardTitle>
          <CardDescription>
            Cálculos basados en el manual oficial de SIMPRO. Fórmula: (Costos Estándar / Costos Reales) × 100
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Métricas principales */}
          {datosGrafico.length > 0 && (
            <div className="grid md:grid-cols-4 gap-4">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    Eficiencia Promedio
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-bold ${getEficienciaColor(eficienciaPromedio)}`}>
                      {eficienciaPromedio.toFixed(1)}%
                    </span>
                    {getEficienciaBadge(eficienciaPromedio)}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Cumplimiento Promedio
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-2xl font-bold ${cumplimientoPromedio >= 95 ? "text-green-600" : cumplimientoPromedio >= 85 ? "text-yellow-600" : "text-red-600"}`}
                    >
                      {cumplimientoPromedio.toFixed(1)}%
                    </span>
                    <Badge variant={cumplimientoPromedio >= 95 ? "default" : "destructive"}>
                      {cumplimientoPromedio >= 95 ? "Excelente" : cumplimientoPromedio >= 85 ? "Bueno" : "Mejorar"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Varianza Promedio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2">
                    <span className={`text-2xl font-bold ${getVarianzaColor(varianzaPromedio)}`}>
                      ${varianzaPromedio.toFixed(2)}
                    </span>
                    <Badge variant={varianzaPromedio > 0 ? "default" : "destructive"}>
                      {varianzaPromedio > 0 ? "Favorable" : varianzaPromedio < 0 ? "Desfavorable" : "Neutral"}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-lg">Último Período</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center">
                    <span className="text-2xl font-bold">#{datosGrafico[datosGrafico.length - 1]?.periodo || 0}</span>
                    <p className="text-sm text-gray-600">
                      {datosGrafico[datosGrafico.length - 1]?.eficiencia.toFixed(1)}% eficiencia
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {/* Formulario para nuevo período */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <h3 className="font-semibold mb-4">Agregar Nuevo Período</h3>
            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div>
                <Label>Período</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.periodo}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      periodo: Number.parseInt(e.target.value) || 1,
                    })
                  }
                />
              </div>
              <div>
                <Label>Producción Buena X</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.produccionX}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      produccionX: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Producción Buena Y</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.produccionY}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      produccionY: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Producción Buena Z</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.produccionZ}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      produccionZ: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid md:grid-cols-4 gap-4 mb-4">
              <div>
                <Label>Rechazos X (opcional)</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.rechazosX || 0}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      rechazosX: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Rechazos Y (opcional)</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.rechazosY || 0}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      rechazosY: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Rechazos Z (opcional)</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.rechazosZ || 0}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      rechazosZ: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Costos Reales ($)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={nuevoPeriodo.costosReales}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      costosReales: Number.parseFloat(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>

            <div className="grid md:grid-cols-3 gap-4 mb-4">
              <div>
                <Label>Demanda X</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.demandaX}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      demandaX: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Demanda Y</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.demandaY}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      demandaY: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
              <div>
                <Label>Demanda Z</Label>
                <Input
                  type="number"
                  value={nuevoPeriodo.demandaZ}
                  onChange={(e) =>
                    setNuevoPeriodo({
                      ...nuevoPeriodo,
                      demandaZ: Number.parseInt(e.target.value) || 0,
                    })
                  }
                />
              </div>
            </div>

            <Button onClick={agregarPeriodo} className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4" />
              Agregar Período
            </Button>
          </div>

          {/* Información de costos estándar */}
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">Costos Estándar SIMPRO (Manual Oficial)</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div className="text-center">
                <span className="font-medium">Producto X</span>
                <p className="text-blue-700">$2.50 por unidad</p>
              </div>
              <div className="text-center">
                <span className="font-medium">Producto Y</span>
                <p className="text-blue-700">$3.50 por unidad</p>
              </div>
              <div className="text-center">
                <span className="font-medium">Producto Z</span>
                <p className="text-blue-700">$4.50 por unidad</p>
              </div>
            </div>
            <p className="text-xs text-blue-600 mt-2">
              * Los rechazos se incluyen en el cálculo de costos estándares según el manual
            </p>
          </div>

          {/* Gráfico de eficiencia */}
          {datosGrafico.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Evolución de Eficiencia vs Estándar</CardTitle>
                <CardDescription>
                  Gráfico basado en la fórmula oficial: (Costos Estándar / Costos Reales) × 100
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={datosGrafico}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="periodo" />
                      <YAxis />
                      <Tooltip
                        formatter={(value: any, name: string) => [
                          `${value.toFixed(2)}${name === "eficiencia" ? "%" : name === "cumplimiento" ? "%" : name === "varianza" ? "" : ""}`,
                          name === "eficiencia"
                            ? "Eficiencia vs Estándar"
                            : name === "cumplimiento"
                              ? "Cumplimiento Demanda"
                              : name === "varianza"
                                ? "Varianza por Unidad ($)"
                                : "Costo Unitario Real",
                        ]}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="eficiencia"
                        stroke="#2563eb"
                        strokeWidth={3}
                        name="Eficiencia vs Estándar (%)"
                      />
                      <Line
                        type="monotone"
                        dataKey="cumplimiento"
                        stroke="#16a34a"
                        strokeWidth={2}
                        name="Cumplimiento Demanda (%)"
                      />
                      <Line
                        type="monotone"
                        dataKey="varianza"
                        stroke="#dc2626"
                        strokeWidth={2}
                        name="Varianza por Unidad ($)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Tabla de resultados detallada */}
          {periodos.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse border border-gray-300">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="border border-gray-300 p-2 text-left">Período</th>
                    <th className="border border-gray-300 p-2 text-center">Prod. Total</th>
                    <th className="border border-gray-300 p-2 text-center">Rechazos</th>
                    <th className="border border-gray-300 p-2 text-center">Costos Estándar</th>
                    <th className="border border-gray-300 p-2 text-center">Costos Reales</th>
                    <th className="border border-gray-300 p-2 text-center">Eficiencia vs Estándar</th>
                    <th className="border border-gray-300 p-2 text-center">Varianza/Unidad</th>
                    <th className="border border-gray-300 p-2 text-center">Cumplimiento</th>
                  </tr>
                </thead>
                <tbody>
                  {periodos.map((periodo, index) => {
                    const totalProduccionX = periodo.produccionX + (periodo.rechazosX || 0)
                    const totalProduccionY = periodo.produccionY + (periodo.rechazosY || 0)
                    const totalProduccionZ = periodo.produccionZ + (periodo.rechazosZ || 0)

                    const costosEstandarTotal =
                      totalProduccionX * costosEstandar.X +
                      totalProduccionY * costosEstandar.Y +
                      totalProduccionZ * costosEstandar.Z

                    const eficiencia = calcularEficienciaVsEstandar(periodo)
                    const varianza = calcularVarianzaPorUnidad(periodo)
                    const cumplimiento = calcularCumplimientoDemanda(periodo)
                    const totalProduccion = periodo.produccionX + periodo.produccionY + periodo.produccionZ
                    const totalRechazos = (periodo.rechazosX || 0) + (periodo.rechazosY || 0) + (periodo.rechazosZ || 0)

                    return (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="border border-gray-300 p-2 font-medium">{periodo.periodo}</td>
                        <td className="border border-gray-300 p-2 text-center">{totalProduccion}</td>
                        <td className="border border-gray-300 p-2 text-center">{totalRechazos}</td>
                        <td className="border border-gray-300 p-2 text-center">${costosEstandarTotal.toFixed(2)}</td>
                        <td className="border border-gray-300 p-2 text-center">${periodo.costosReales.toFixed(2)}</td>
                        <td className="border border-gray-300 p-2 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className={getEficienciaColor(eficiencia)}>{eficiencia.toFixed(1)}%</span>
                            {getEficienciaBadge(eficiencia)}
                          </div>
                        </td>
                        <td className="border border-gray-300 p-2 text-center">
                          <span className={getVarianzaColor(varianza)}>${varianza.toFixed(2)}</span>
                        </td>
                        <td className="border border-gray-300 p-2 text-center">
                          <span
                            className={
                              cumplimiento >= 95
                                ? "text-green-600"
                                : cumplimiento >= 85
                                  ? "text-yellow-600"
                                  : "text-red-600"
                            }
                          >
                            {cumplimiento.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Consejos basados en el manual */}
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2 flex items-center gap-2">
                <Target className="w-4 h-4" />
                Estrategias para Alta Eficiencia (Manual SIMPRO)
              </h4>
              <ul className="text-sm text-green-700 space-y-1">
                <li>
                  • <strong>Minimizar rechazos</strong> - Invertir en control de calidad
                </li>
                <li>
                  • <strong>Optimizar eficiencia de operadores</strong> - Entrenamiento continuo
                </li>
                <li>
                  • <strong>Reducir paradas de máquina</strong> - Mantenimiento preventivo
                </li>
                <li>
                  • <strong>Cumplir demanda exacta</strong> - Evitar sobreproducción
                </li>
                <li>
                  • <strong>Controlar costos reales</strong> - Minimizar sobre-tiempo
                </li>
              </ul>
            </div>

            <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4" />
                Factores que Reducen Eficiencia
              </h4>
              <ul className="text-sm text-red-700 space-y-1">
                <li>
                  • <strong>Alto porcentaje de rechazos</strong> - Aumenta costos estándares
                </li>
                <li>
                  • <strong>Operadores ineficientes</strong> - Aumenta horas necesarias
                </li>
                <li>
                  • <strong>Paradas de máquina frecuentes</strong> - Reduce capacidad
                </li>
                <li>
                  • <strong>Uso excesivo de sobre-tiempo</strong> - Aumenta costos reales
                </li>
                <li>
                  • <strong>Cambios frecuentes de producto</strong> - Tiempo de preparación
                </li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
