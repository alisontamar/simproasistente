"use client"

import { useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calculator } from "lucide-react"

interface DecisionData {
  periodo: number
  controlCalidad: number
  mantenimiento: number
  ordenNormal: number
  ordenExpress: number
  linea1: {
    maquina1: { producto: number; operario: number; horas: number; entrenamiento: boolean }
    maquina2: { producto: number; operario: number; horas: number; entrenamiento: boolean }
    maquina3: { producto: number; operario: number; horas: number; entrenamiento: boolean }
    maquina4: { producto: number; operario: number; horas: number; entrenamiento: boolean }
  }
  linea2: {
    maquina1: { producto: number; operario: number; horas: number; entrenamiento: boolean }
    maquina2: { producto: number; operario: number; horas: number; entrenamiento: boolean }
    maquina3: { producto: number; operario: number; horas: number; entrenamiento: boolean }
    maquina4: { producto: number; operario: number; horas: number; entrenamiento: boolean }
  }
}

export default function CalculadoraDecisiones() {
  const [decision, setDecision] = useState<DecisionData>({
    periodo: 2,
    controlCalidad: 0,
    mantenimiento: 0,
    ordenNormal: 0,
    ordenExpress: 0,
    linea1: {
      maquina1: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
      maquina2: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
      maquina3: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
      maquina4: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
    },
    linea2: {
      maquina1: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
      maquina2: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
      maquina3: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
      maquina4: { producto: 0, operario: 0, horas: 0, entrenamiento: false },
    },
  })

  const [resultados, setResultados] = useState<any>(null)

  const productosMap = {
    0: "Sin asignar",
    1: "X/X'",
    2: "Y/Y'",
    3: "Z/Z'",
  }

  const tasasProduccion = {
    1: 50, // X
    2: 40, // Y
    3: 30, // Z
  }

  const calcularResultados = () => {
    let costoTotal = 0
    const produccionEstimada = { X: 0, Y: 0, Z: 0, "X'": 0, "Y'": 0, "Z'": 0 }
    let horasTotales = 0
    const operariosUsados = new Set()

    // Costos de inversiones
    costoTotal += decision.controlCalidad + decision.mantenimiento

    // Costos de órdenes
    if (decision.ordenNormal > 0) costoTotal += 100
    if (decision.ordenExpress > 0) costoTotal += 175

    // Calcular por línea
    const calcularLinea = (linea: any, esLinea1: boolean) => {
      Object.entries(linea).forEach(([maquina, config]: [string, any]) => {
        if (config.operario > 0 && config.horas > 0 && config.producto > 0) {
          operariosUsados.add(config.operario)
          horasTotales += config.horas

          // Costo laboral
          const horasNormales = Math.min(config.horas, 8)
          const horasSobretiempo = Math.max(0, config.horas - 8)
          const costoLaboral = Math.max(horasNormales * 2, 8) + horasSobretiempo * 3
          costoTotal += costoLaboral

          // Costo de uso de equipo
          costoTotal += config.horas * 10

          // Costo de entrenamiento
          if (config.entrenamiento) costoTotal += 20

          // Producción estimada (asumiendo 100% eficiencia)
          const tasa = tasasProduccion[config.producto as keyof typeof tasasProduccion] || 0
          const unidades = config.horas * tasa

          if (esLinea1) {
            if (config.producto === 1) produccionEstimada["X'"] += unidades
            if (config.producto === 2) produccionEstimada["Y'"] += unidades
            if (config.producto === 3) produccionEstimada["Z'"] += unidades
          } else {
            if (config.producto === 1) produccionEstimada.X += unidades
            if (config.producto === 2) produccionEstimada.Y += unidades
            if (config.producto === 3) produccionEstimada.Z += unidades
          }
        }
      })
    }

    calcularLinea(decision.linea1, true)
    calcularLinea(decision.linea2, false)

    // Costo de materia prima estimado
    const materiaPrimaRequerida = produccionEstimada["X'"] + produccionEstimada["Y'"] * 2 + produccionEstimada["Z'"] * 3
    const costoMateriaPrima = materiaPrimaRequerida * 1.1 // Precio base
    costoTotal += costoMateriaPrima

    setResultados({
      costoTotal,
      produccionEstimada,
      horasTotales,
      operariosUsados: operariosUsados.size,
      materiaPrimaRequerida,
      costoMateriaPrima,
    })
  }

  const MaquinaConfig = ({ linea, maquina, esLinea1 }: { linea: string; maquina: string; esLinea1: boolean }) => {
    const config = decision[linea as keyof DecisionData][maquina as keyof any]

    return (
      <div className="p-4 border rounded-lg space-y-3">
        <h4 className="font-semibold">{maquina.charAt(0).toUpperCase() + maquina.slice(1)}</h4>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Producto</Label>
            <Select
              value={config.producto.toString()}
              onValueChange={(value) => {
                const newDecision = { ...decision }
                newDecision[linea as keyof DecisionData][maquina as keyof any].producto = Number.parseInt(value)
                setDecision(newDecision)
              }}
            >
              <SelectTrigger className="h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="0">Sin asignar</SelectItem>
                <SelectItem value="1">{esLinea1 ? "X'" : "X"}</SelectItem>
                <SelectItem value="2">{esLinea1 ? "Y'" : "Y"}</SelectItem>
                <SelectItem value="3">{esLinea1 ? "Z'" : "Z"}</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-xs">Operario</Label>
            <Input
              type="number"
              min="0"
              max="28"
              value={config.operario}
              onChange={(e) => {
                const newDecision = { ...decision }
                newDecision[linea as keyof DecisionData][maquina as keyof any].operario =
                  Number.parseInt(e.target.value) || 0
                setDecision(newDecision)
              }}
              className="h-8"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label className="text-xs">Horas</Label>
            <Input
              type="number"
              min="0"
              max="12"
              value={config.horas}
              onChange={(e) => {
                const newDecision = { ...decision }
                newDecision[linea as keyof DecisionData][maquina as keyof any].horas =
                  Number.parseInt(e.target.value) || 0
                setDecision(newDecision)
              }}
              className="h-8"
            />
          </div>

          <div className="flex items-center space-x-2 pt-4">
            <input
              type="checkbox"
              id={`${linea}-${maquina}-entrenamiento`}
              checked={config.entrenamiento}
              onChange={(e) => {
                const newDecision = { ...decision }
                newDecision[linea as keyof DecisionData][maquina as keyof any].entrenamiento = e.target.checked
                setDecision(newDecision)
              }}
            />
            <Label htmlFor={`${linea}-${maquina}-entrenamiento`} className="text-xs">
              Entrenamiento
            </Label>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calculator className="w-5 h-5" />
            Calculadora de Decisiones SIMPRO
          </CardTitle>
          <CardDescription>Ingresa tu decisión actual y calcula los resultados estimados</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Información General */}
          <div className="grid md:grid-cols-4 gap-4">
            <div>
              <Label>Período</Label>
              <Input
                type="number"
                value={decision.periodo}
                onChange={(e) => setDecision({ ...decision, periodo: Number.parseInt(e.target.value) || 2 })}
              />
            </div>
            <div>
              <Label>Control de Calidad ($)</Label>
              <Input
                type="number"
                min="0"
                max="9999"
                value={decision.controlCalidad}
                onChange={(e) => setDecision({ ...decision, controlCalidad: Number.parseInt(e.target.value) || 0 })}
              />
            </div>
            <div>
              <Label>Mantenimiento ($)</Label>
              <Input
                type="number"
                min="0"
                max="9999"
                value={decision.mantenimiento}
                onChange={(e) => setDecision({ ...decision, mantenimiento: Number.parseInt(e.target.value) || 0 })}
              />
            </div>
          </div>

          {/* Órdenes de Materia Prima */}
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <Label>Orden Normal (unidades)</Label>
              <Input
                type="number"
                min="0"
                value={decision.ordenNormal}
                onChange={(e) => setDecision({ ...decision, ordenNormal: Number.parseInt(e.target.value) || 0 })}
              />
              <p className="text-xs text-gray-500 mt-1">Llega en 3 días - Costo: $100</p>
            </div>
            <div>
              <Label>Orden Express (unidades)</Label>
              <Input
                type="number"
                min="0"
                value={decision.ordenExpress}
                onChange={(e) => setDecision({ ...decision, ordenExpress: Number.parseInt(e.target.value) || 0 })}
              />
              <p className="text-xs text-gray-500 mt-1">Llega en 1 día - Costo: $175</p>
            </div>
          </div>

          <Separator />

          {/* Línea 1 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Línea 1 - Producción Intermedia</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MaquinaConfig linea="linea1" maquina="maquina1" esLinea1={true} />
              <MaquinaConfig linea="linea1" maquina="maquina2" esLinea1={true} />
              <MaquinaConfig linea="linea1" maquina="maquina3" esLinea1={true} />
              <MaquinaConfig linea="linea1" maquina="maquina4" esLinea1={true} />
            </div>
          </div>

          <Separator />

          {/* Línea 2 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Línea 2 - Producto Final</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              <MaquinaConfig linea="linea2" maquina="maquina1" esLinea1={false} />
              <MaquinaConfig linea="linea2" maquina="maquina2" esLinea1={false} />
              <MaquinaConfig linea="linea2" maquina="maquina3" esLinea1={false} />
              <MaquinaConfig linea="linea2" maquina="maquina4" esLinea1={false} />
            </div>
          </div>

          <div className="flex gap-4">
            <Button onClick={calcularResultados} className="flex items-center gap-2">
              <Calculator className="w-4 h-4" />
              Calcular Resultados
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Resultados */}
      {resultados && (
        <Card>
          <CardHeader>
            <CardTitle>Resultados Estimados</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div>
                <h4 className="font-semibold mb-3">Costos</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Costo Total Estimado:</span>
                    <Badge variant="outline">${resultados.costoTotal.toFixed(2)}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Materia Prima:</span>
                    <span>${resultados.costoMateriaPrima.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Producción Estimada</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>X':</span>
                    <Badge variant="outline">{resultados.produccionEstimada["X'"]} unid</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Y':</span>
                    <Badge variant="outline">{resultados.produccionEstimada["Y'"]} unid</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Z':</span>
                    <Badge variant="outline">{resultados.produccionEstimada["Z'"]} unid</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>X:</span>
                    <Badge variant="outline">{resultados.produccionEstimada.X} unid</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Y:</span>
                    <Badge variant="outline">{resultados.produccionEstimada.Y} unid</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Z:</span>
                    <Badge variant="outline">{resultados.produccionEstimada.Z} unid</Badge>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-3">Recursos</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Operarios Usados:</span>
                    <Badge variant="outline">{resultados.operariosUsados}</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Horas Totales:</span>
                    <Badge variant="outline">{resultados.horasTotales}h</Badge>
                  </div>
                  <div className="flex justify-between">
                    <span>Materia Prima Req.:</span>
                    <Badge variant="outline">{resultados.materiaPrimaRequerida} unid</Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
