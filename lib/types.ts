// Tipos de datos para el sistema

export interface Cobrador {
  id?: string;
  codigo: string;
  cobrador: string;
  estado: 'A' | 'I' | '1' | '0' | 1 | 0;
  periodo: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Usuario {
  id?: string;
  usuario: string;
  clave?: string;       // el backend nunca devuelve la clave
  activo?: boolean;
  secuenciaComprobante?: number;
  codigo: number;
  codigoUsuario?: string;
  email?: string;
  rol?: 'admin' | 'cajero'; // Rol del usuario en el panel web
  sucursal?: string;
  caja?: string;
  cobrador?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface UsuarioPermiso {
  id?: string;
  periodo: string;
  usuario: string;
  autorizado: 'S' | 'N';
  inventario?: 'S' | 'N';
  facturacion?: 'S' | 'N';
  cartera?: 'S' | 'N';
  bancos?: 'S' | 'N';
  contabilidad?: 'S' | 'N';
  dimm?: 'S' | 'N';
  compras?: 'S' | 'N';
  depositos?: 'S' | 'N';
  gastos?: 'S' | 'N';
  debitoCreditos?: 'S' | 'N';
  productos?: 'S' | 'N';
  codigo?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Cliente {
  id?: string;
  cedula: string;
  nombre: string;
  telefono: string;
  direccion: string;
  saldoPendiente: number;
  saldoVencido: number;
  saldoPorVencer: number;
  totalContratos: number;
  contratos?: ContratoCliente[];
  diasMora?: number;
  estadoMora?: string;
  activo: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface LetraContrato {
  numero: number; // 0 = entrada, 1,2,3... = letras
  fechaVencimiento: any;
  valor: number;
  pago: number;
  valordevo: number;
  rtfuente: number;
  rtiva: number;
  pendiente: number;
  estado: 'pendiente' | 'pagado' | 'vencido' | 'parcial';
}

export interface ContratoCliente {
  transaccion: string;
  tipoDoc: string;
  fechaEmision: Date;
  referencia?: string;
  linea?: string; // Producto / línea (de SQL)
  sucursal?: number; // Sucursal del contrato (ID numérico de SQL Anywhere, ej: 1=Jipijapa, 2=Esmeralda)
  totalContrato: number;
  pago: number; // Total pagado del contrato
  nc: number; // Nota de credito del contrato
  saldoVencido: number;
  saldoPorVencer: number;
  totalLetras: number;
  letrasPagadas: number;
  fechaUltimoPago?: Date;
  fechaVencimiento?: Date;
  diasMora: number;
  estadoMora: string;
  montoUltimoPago?: number;
  letras?: LetraContrato[];
}

export interface DashboardStats {
  totalClientes: number;
  totalCobradores: number;
  totalUsuarios: number;
  clientesConDeuda: number;
  saldoTotal: number;
  saldoVencido: number;
}

export interface Cobro {
  id?: string;
  clienteId: string;
  clienteCedula: string;
  clienteNombre: string;
  contratoId?: string;
  contratoReferencia?: string;
  contratoLinea?: string; // Línea/producto del contrato
  numeroLetra?: number;
  letrasPagadas?: Array<{ numero: number; monto: number }>;
  totalLetras?: number;
  numeroComprobante?: string;
  monto: number;
  saldoAnterior: number;
  saldoNuevo: number;
  formaPago: 'efectivo' | 'transferencia' | 'cheque' | 'tarjeta';
  datosCheque?: {
    banco: string;
    numeroCheque: string;
    valor: number;
  };
  tipoTarjeta?: string;
  fecha: Date;
  imageUrl?: string;
  observaciones?: string;
  latitude?: number;
  longitude?: number;
  createdBy?: string;
  sucursal?: string;         // Sucursal del cobrador (nombre)
  contratoSucursal?: number; // Sucursal del contrato (ID numérico directo de SQL Anywhere)
  caja?: string;
  cobrador?: string;
  createdAt?: Date;
  updatedAt?: Date;
  syncStatus?: 'pending' | 'synced' | 'error' | 'anulado';
  offlineSync?: boolean;
  anulado?: boolean;
  anulacionEstado?: 'solicitada' | 'confirmada' | null; // anulación de un cobro ya enviado al ERP
}

// Desglose de billetes y monedas
export interface DesgloseDenominaciones {
  billetes: {
    cien: number;      // $100
    cincuenta: number; // $50
    veinte: number;    // $20
    diez: number;      // $10
    cinco: number;     // $5
    uno: number;       // $1
  };
  monedas: {
    un_dolar: number; // $1.00
    cincuenta_centavos: number; // $0.50
    veinticinco_centavos: number; // $0.25
    diez_centavos: number; // $0.10
    cinco_centavos: number; // $0.05
    un_centavo: number; // $0.01
  };
}

export interface ChequeArqueo {
  banco: string;
  numeroCheque: string;
  valor: number;
}

export interface EncajeCaja {
  id?: string;
  usuarioNombre: string;
  fecha: Date;
  efectivo: number;
  desglose?: DesgloseDenominaciones; // Desglose de billetes y monedas (opcional para compatibilidad)
  transferencia: number;
  cheques?: ChequeArqueo[];
  totalCheques?: number;
  tarjeta?: number;
  totalDeclarado: number;
  totalCobrado: number;
  efectivoCobrado: number;
  transferenciaCobrado: number;
  chequeCobrado?: number;
  tarjetaCobrado?: number;
  diferencia: number;
  observaciones?: string;
  createdAt?: Date;
  updatedAt?: Date;
  syncStatus?: 'pending' | 'synced' | 'error';
}

export interface ActividadReciente {
  id: string;
  tipo: 'cobro' | 'encaje';
  usuario: string;
  monto: number;
  clienteNombre?: string;
  fecha: Date;
  formaPago?: string;
  diferencia?: number;
}

export interface EstadisticasCobros {
  totalCobrado: number;
  totalEfectivo: number;
  totalTransferencias: number;
  cantidadCobros: number;
  topCobradores: Array<{
    usuario: string;
    total: number;
    cantidad: number;
  }>;
}

export interface AuthUser {
  uid: string;
  email: string;
  displayName?: string;
  role?: 'admin' | 'cobrador';
}
