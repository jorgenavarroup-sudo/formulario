/**
 * SISGEFIN Contract Generator — app.js v2
 * Improvements over v1:
 *  - Modular design: state, rendering, and events are clearly separated
 *  - Progress tracking with live counter & badge
 *  - Zoom in/out for document preview
 *  - Loading overlay during PDF processing
 *  - Drag-and-drop support on the upload zone
 *  - Input auto-fills class "filled" for visual feedback
 *  - XSS-safe text sanitization on user inputs
 *  - Cleaner state management (orphan cleanup on template update)
 */

/* ── STATE ── */
const state = {
    variables:      [],   // Current unique var names from template
    formData:       {},   // { varName: value }
    cotizacaoImgs:  [],   // Array of Data URLs (pages from PDF or single image)
    zoomLevel:      1.0,
};

const VARIABLE_REGEX = /\{\{([^}]+)\}\}/g;

/* ── DOM REFS ── */
const $ = id => document.getElementById(id);
const templateEditor    = $('template-editor');
const dynamicForm       = $('dynamic-form');
const documentPreview   = $('document-preview');
const documentWrapper   = $('document-wrapper');
const btnUpdateTemplate = $('btn-update-template');
const btnPrint          = $('btn-print');
const uploadInput       = $('upload-cotizacion');
const uploadZone        = $('upload-zone');
const uploadFilename    = $('upload-filename');
const progressBar       = $('progress-bar');
const progressText      = $('progress-text');
const statusBadge       = $('status-badge');
const statusText        = $('status-text');
const loadingOverlay    = $('loading-overlay');
const zoomLabel         = $('zoom-label');
const tabBtns           = document.querySelectorAll('.tab-btn');
const tabContents       = document.querySelectorAll('.tab-content');

/* ═══════════════════════════════════
   DEFAULT CONTRACT TEMPLATE
═══════════════════════════════════ */
const DEFAULT_TEMPLATE = `<div style="text-align: center; margin-bottom: 24px;">
    <img src="logoprbussines.png" alt="PR Business Solutions" style="max-height: 100px; max-width: 320px; object-fit: contain;">
</div>

<p style="text-align:center;"><strong>CONTRATO DE SERVICIO PARA LA IMPLEMENTACION Y USO DEL SISTEMA DE GESTION PARA FINANCIERA</strong></p>

<p>Nosotros, <strong>{{Nombre contratante}}</strong> mayor de edad, quien se identifica con cédula de <strong>{{DNI o cedula}}</strong>, en su calidad de apoderado General de Administración de <strong>{{Nombre de empresa contratada}}</strong> debidamente constituida de conformidad a las Leyes de la República de Panamá, acredita la existencia legal de su representación con los siguientes documentos: a).- Aviso de Operación, autorizada en la Ciudad de Panamá, en adelante denominado como EL CONTRATANTE Y <strong>{{Nombre de proveedor}}</strong> con numero de cedula <strong>{{DNI o cedula proveedor}}</strong> representando a <strong>{{Nombre de empresa del proveedor}}</strong>, en adelante identificado como EL PROVEEDOR el cual será el encargado de la comercialización, implementación, soporte y capacitación del personal operativo y contable contemplada en la oferta para el SISTEMA DE GESTION PARA FINANCIERAS el cual de ahora se denominara SISGEFIN.</p>

<p><strong>CLÁUSULA PRIMERA: (OBJETO DEL CONTRATO).</strong></p>
<p>EL CONTRATANTE a través del presente, contrata los servicios de EL PROVEEDOR para la implementación del sistema SISGEFIN en su versión PRIVATE elegida por el contratante, capacitar al personal y brindar acceso a los módulos a cantidad de usuarios pactados en la oferta. LA CUAL CUENTA CON</p>
<ul>
    <li>Plataforma Operativa de Gestión para Financieras</li>
    <li>Modulo Contable integrado</li>
</ul>

<p>Se establece en esta primera cláusula que el responsable del producto SISGEFIN apunta a EL PROVEEDOR como dueño del código fuente lo que hace de su responsabilidad el funcionamiento operacional de la plataforma, implementaciones, desarrollos y todo lo solicitado por EL CONTRATANTE, el cual también podrá solicitar requerimientos, desarrollo o reportes adicionales a EL PROVEEDOR, las cuales pasaran por un periodo de evaluación por EL PROVEEDOR y sus desarrolladores para determinar el tiempo de entrega y si la misma tendrá un costo adicional. Todos los módulos, pantallas, requerimientos, reportes, funciones, tablas, bases de datos solicitados como requerimiento adicional independientemente tengan o no tenga costo, serán incorporados a todas las versiones del sistema gestión para financieras – SISGEFIN.</p>

<p><strong>MÓDULOS</strong></p>
<p><u>OPERATIVO</u></p>
<ul>
    <li>Cálculo de Prestamos</li><li>Proformas</li><li>Prestamos</li><li>Maestro de clientes</li>
    <li>Maestro de Proveedores</li><li>Chequeras</li><li>Bancos</li><li>Cuentas x Cobrar</li>
    <li>Cuentas x Pagar</li><li>Cargas de planillas de descuentos</li><li>Aplicación de intereses por mora</li>
    <li>Ajustes débito y crédito a prestamos</li><li>Refinanciamientos</li><li>Cobros de prestamos</li>
    <li>Cancelación anticipada</li>
</ul>

<p><u>CONTABLE</u></p>
<ul>
    <li>Balance de comprobación</li><li>Conciliación Bancaria</li><li>Estado de Resultados</li>
    <li>Cierre de periodos fiscales</li><li>Comprobantes</li><li>Movimientos de cuentas contables</li>
</ul>

<p><u>SALIDAS O REPORTERIA</u></p>
<ul>
    <li>Tablero Monitoreo</li><li>Comportamiento de préstamos Cancelados</li><li>Cobros Extraordinarios</li>
    <li>Pívot de Prestamos</li><li>Desglose de Pagos a Préstamo</li><li>Pívot de Cobros</li>
    <li>Resumen de Medios de Pago</li><li>Resumen de Cobros</li><li>Balance de Comprobación</li>
    <li>Movimiento de Cuentas Contables</li><li>Estado De Resultado</li>
    <li>Informe de Cheques y Transferencias</li><li>APC Refere</li><li>APC Clientes</li>
    <li>Resumen de Cobros por Dia</li><li>Informe de Prestamos Cancelados</li>
    <li>Informe de Saldos de Rubros de Prestamos</li><li>Informe de Nombres de la OFAC</li>
    <li>Informe de Prestamos Activos y Cancelados</li><li>Informe de Clientes</li>
    <li>Informe de Prestamos con Datos de Clientes</li><li>Pívot de Prestamos solo Activos</li>
    <li>Informe de Clasificación de Prestamos</li><li>Informe clientes y sus prestamos</li>
    <li>Iniciativa y Posibles Clientes Suscritos</li><li>Movimientos de Cuenta Contables del Catalogo</li>
    <li>Informe Detallado de la Cartera</li><li>Informe de Saldo de Cartera Resumido por Entidad</li>
    <li>Ordenes de Descuentos</li><li>Informe de Intereses Devengados</li>
    <li>Tablero de La cartera al día de Hoy</li><li>Tablero para Gerencia</li>
    <li>Tablero de Prestamos</li><li>Dashboard De sucursal</li>
    <li>Informe de Prestamos y Datos de Clientes</li><li>Informe de Caja</li>
    <li>Conforme de Entrega de Devolución de letras</li><li>Etc.</li>
</ul>

<p><u>Módulo de Auditoria de usuarios o Log (solo en versiones con db exclusivas)</u></p>
<ul><li>Log de usuarios y auditoria de aplicaciones</li></ul>

<p><u>Aprobaciones y autorizaciones</u></p>
<ul>
    <li>Aprobación de prestamos</li><li>Proceso de Planillas</li><li>Anulación de Prestamos</li>
</ul>

<p><u>Módulo de Cargas</u></p>
<ul>
    <li>Cargas de Planillas de descuento</li>
    <li>Carga de Archivo para pareo de la ofac</li>
    <li>Permiso para usuarios para procesar planillas</li>
</ul>

<p><strong>FECHA DEL CONTRATO</strong><br>{{Fecha del contrato}}</p>
<p><strong>EL PROVEEDOR</strong><br>{{Nombre de empresa del proveedor}}</p>
<p><strong>USO DE LICENCIA</strong><br>EL CONTRATANTE manifiesta y pacta que solo tendrá derecho al uso del software SIGESFIN para uso de sus operaciones operativas y contables, la cual no se podrá comercializar ni pasar bajo ninguna índole o circunstancia a otra entidad.</p>
<p><strong>PROPIEDAD INTELECTUAL</strong><br>El software SIGESFIN es propiedad intelectual de EL PROVEEDOR</p>
<p><strong>VERSION A CONTRATAR</strong><br>{{Version a contratar}}</p>
<p><strong>CANTIDAD DE EMPRESAS</strong><br>{{Cantidad de empresas}}</p>
<p><strong>CANTIDAD DE USUARIOS</strong><br>{{Cantidad de usuarios}}</p>
<p><strong>CANTIDAD DE SUCURSALES</strong><br>{{Cantidad de sucursales}}</p>
<p><strong>ACCESO AL SISTEMA</strong><br>El acceso se brindará vía web a través de un navegador DE Internet URL de acceso https://sisgefin.net O en el caso de las versiones perpetuas o superior se puede habilitar un dominio elegido por EL CONTRATANTE y que el mismo cuente con disponibilidad dentro de la internet, en caso de que EL CONTRATANTE de su elección por perpetua con dominio personalizado la misma debe facilitar las credenciales a el proveedor para los respectivos mantenimiento e implementación sin obviar los mantenimientos</p>

<p><strong>CLÁUSULA SEGUNDA: (VALOR DEL SERVICIO Y CONDICIONES DE PAGO)</strong></p>
<p>VERSION PRIVATE:<br>EL CONTRATANTE pagará a EL PROVEEDOR de conformidad a la Oferta económica, la cantidad de <strong>{{Monto total en letras}}</strong> dólares americanos ($<strong>{{Monto total en numeros}}</strong>), Por la implementación y uso de SISGEFIN, que es el Objeto de este Contrato, recibidos a satisfacción y aceptación por EL CONTRATANTE según las especificaciones señaladas en el presente contrato.</p>
<p>EL PROVEEDOR se reserva el derecho de suspensión del servicio por falta de pago o saldos pendientes referente a la implementación 60 días calendarios posterior a la salida a Producción.</p>

<p>LOS ENTREGABLES DE ESTA OFERTA SON:</p>
<ul>
    <li>SIGESFIN, todos sus módulos correspondientes a la versión operando, descritos en la sección de Módulos</li>
    <li>Cronograma de Implementación</li>
    <li>Entidad financiera creada</li>
    <li>Accesos de {{Cantidad de usuarios}} Usuarios según grupo de roles</li>
    <li>5 reportes o formatos requeridos por el cliente en funcionamiento</li>
    <li>Modulo contable</li>
    <li>Capacitación del personal cantidad contratada o menor. No disminuye el precio de la oferta si son menos personas en la capacitación</li>
    <li>Ambiente de producción y ambiente de prueba ambos en funcionamiento.</li>
    <li>Usuario para panel de administración del hosting del dominio</li>
</ul>

<p><strong>CLÁUSULA TERCERA (PLAZO DE EJECUCIÓN DEL SERVICIO).</strong></p>
<p>EL PROVEEDOR tendrá un plazo de SESENTA Y nueve horas (69) que equivalen a 120 días como máximo para la implementación del sistema de Gestión para financieras, iniciando las actividades inmediatamente después de haber sido firmado el presente contrato por todas las partes. comprometiéndose y obligándose a concluirlos a satisfacción de EL CONTRATANTE.</p>
<ul>
    <li>Los días se contabilizan como días hábiles en horario de 8am a 5pm (vía virtual o presencial)</li>
    <li>El total de días no se pueden asumir como días calendarios consecutivos, ya que un conjunto de implementadores y/o desarrolladores trabajarán de manera simultánea en las diferentes aplicaciones o módulos para garantizar las entregas en los tiempos establecidos.</li>
</ul>
<p>En caso que EL PROVEEDOR no cumpla con el plazo pactado de 120 días a partir de la fecha de abono de arranque, EL CONTRATANTE podría exigir la devolución del abono o abonos realizados hasta la fecha, contemplando un plan de devolución con un plazo no mayor a 30 días, a partir de la solicitud, siempre y cuando no estén los siguientes puntos completados:</p>
<ul>
    <li>Plataforma sisgefin montada y con acceso a todos sus módulos</li>
    <li>Maestro de clientes cargados y migración cargada</li>
    <li>Saldo de cartera cuadrado</li>
    <li>Acceso a la plataforma de los {{Cantidad de usuarios}} usuarios inscritos</li>
    <li>Requerimiento o desarrollo adicional de plantilla de intereses</li>
    <li>Impresión de contratos</li>
    <li>Cálculos de prestamos</li>
    <li>Cheque de desembolso</li>
    <li>Cálculo de cancelación anticipada</li>
</ul>

<p><strong>CLÁUSULA CUARTA: (GARANTIA Y SOPORTE TECNICO DEL SERVICIO)</strong></p>
<p>EL PROVEEDOR se brindará una garantía y soporte técnico ilimitado mientras EL CONTRATANTE esté al día con el pago mensual y/o mantenimiento contratado en tal sea el caso por el uso del sistema según cantidad de usuario solicitados. El soporte técnico tendrá los alcances que se describe a continuación:</p>
<ul>
    <li>El soporte técnico se limita a realizar aclaraciones y consultas relacionadas con la aplicación, al uso de esta y de las funcionalidades presentadas.</li>
    <li>El soporte técnico suministrado es Soporte Técnico Básico, y será brindado vía service Desk, Telefónico, WhatsApp o Email en horario 5x8x4 (de lunes a viernes, de 8 a 5pm y hasta un tiempo de repuesta de 4 horas).</li>
    <li>El soporte técnico atenderá si se determina que el problema tiene su origen en el propio software, se procederá conforme garantía. En caso de que la falla tenga su origen fuera de la aplicación no se considerará un tema de soporte técnico y por lo tanto no se brindará el servicio.</li>
</ul>
<p>La garantía y soporte técnico no incluye:</p>
<ul>
    <li>En ningún caso se tomará como garantía y/o soporte técnico un nuevo requerimiento.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico a problemas de hardware, tales como fallas en los equipos de escritorio, laptops y móviles de uso y propiedad del cliente.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico a problemas relacionados con sistema operativo y/o software de terceros que afecten directa o indirectamente a las aplicaciones en los equipos de escritorio, laptops y móviles de uso y propiedad del cliente.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico a problemas de virus, malware, spyware y otros relacionados en los equipos de escritorio, laptops y móviles de uso y propiedad del cliente.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico cualquier problema que no tenga su origen en la propia aplicación.</li>
</ul>

<p><strong>CLÁUSULA QUINTA: (DOCUMENTOS DEL CONTRATO).</strong></p>
<p>Los siguientes documentos forman parte del presente Contrato, por lo tanto, EL CONTRATANTE Y EL PROVEEDOR deben seguirlos y respetarlos:<br>Las ofertas económicas contemplada en la cláusula Primera. Presentada por EL PROVEEDOR y aprobadas por EL CONTRATANTE.</p>

<p><strong>CLÁUSULA SEXTA: (NATURALEZA JURIDICA DEL CONTRATO).</strong></p>
<p>EL CONTRATANTE conviene expresamente con EL PROVEEDOR que el presente CONTRATO es de naturaleza esencial y estrictamente mercantil, y por lo tanto no existe, ni existirá en lo futuro relación laboral, ni de seguridad social alguna entre EL CONTRATANTE Y EL PROVEEDOR, o entre el personal subordinados o empleados bajo sus órdenes, por no existir vínculo alguno de dependencia entre EL CONTRATANTE Y EL PROVEEDOR, o sus subordinados o empleados.<br>EL CONTRATANTE conviene con PROVEEDOR, que, bajo ningún criterio, ni circunstancia, podrá transferir o delegar a la otra las obligaciones consignadas en esta cláusula respecto de su propio personal.</p>

<p><strong>CLÁUSULA SEPTIMA: (OBLIGACIONES Y ATRIBUCIONES DE EL PROVEEDOR).</strong></p>
<p>EL PROVEEDOR será el único responsable de la organización de los trabajos para la ejecución del servicio, para los cuales fue contratado. Será pleno y enteramente responsable de todos los Equipos, Herramientas, Recursos Técnicos, Materiales y Personal Calificado, utilizados en la prestación y ejecución del servicio durante el periodo de implementación</p>

<p><strong>CLÁUSULA OCTAVA: (OBLIGACIONES Y ATRIBUCIONES DE EL CONTRATANTE)</strong></p>
<p>Garantizar el personal y usuario como contraparte, durante el periodo en que se realice el servicio y establecer los lideres del proyecto por parte de EL CONTRATANTE.<br>En caso de que los líderes del proyecto por parte de EL CONTRATANTE se ausenten por cualquier razón por más de 15 días, este nombrará a un líder sustituto que continúe con la ejecución del proyecto hasta la entrega de este conforme</p>
<p>Garantizar permisos y el acceso a Internet con una buena conexión y estable a todos los usuarios que utilicen el Sistema De Gestión para Financieras.</p>
<p>EL CONTRATANTE, pagará a EL PROVEEDOR por los servicios prestados y contratados de acuerdo con lo establecido en la forma de pago según la versión elegida por EL CONTRATANTE.</p>
<p>EL CONTRATANTE para beneficio del Proyecto podrá solicitar a EL PROVEEDOR trabajos adicionales todo de acuerdo con lo estipulado en el presente CONTRATO. Estos trabajos serán revisados y aprobados por ambas partes, y esto pudiera derivar o no en un requerimiento nuevo que se ofertará por separado.</p>

<p><strong>CLÁUSULA NOVENA: (MODIFICACIONES AL CONTRATO)</strong></p>
<p>El presente contrato, podrá ser modificado y/o reformado a solicitud de una de las partes o por mutuo acuerdo entre las mismas, mediante un documento similar a éste, el cual se agregará como Adendum de este Contrato.</p>

<p><strong>CLÁUSULA DECIMA: (VIGENCIA, RENOVACIÓN Y TERMINACION DEL CONTRATO)</strong></p>
<p>Implementación<br>Vigencia máxima de sesenta (120) días a partir de la firma del contrato. Una vez empezado el periodo de implementación y después de la creación, de la empresa, y creación de los usuarios EL CONTRATANTE no podrá solicitar ni exigir devolución de todos los pagos realizados a EL PROVEEDOR que correspondan al proyecto de implementación, ni de las recurrencias mensuales ya pagadas por permiso de acceso al sistema, ni pagos ya realizados a EL PROVEEDOR</p>
<p>EL PROVEEDOR Suministrará el cronograma de implementación cinco días laborables después de que EL CONTRATANTE efectué el abono de arranque estipulado en la forma de pago conjuntamente con la aprobación del contrato, en el cronograma de implementación se detalla las actividades que deberá ser realizada o entregada por cada una de las partes en los tiempos descrito en mencionado documento.</p>
<p>Si todos los puntos descritos en el cronograma de implementación han sido establecidos, EL CONTRATANTE da por confirmado que el trabajo fue realizado y se compromete a pagar el saldo correspondiente al proyecto de implementación establecido en la CLAUSULA SEGUNDA</p>
<p>Si EL CONTRATANTE tomara la decisión de cerrar la empresa establecida en la oferta por cualquier motivo o circunstancia durante el periodo de implementación, EL CONTRATANTE deberá realizar la cancelación del saldo pendiente correspondiente al monto total de la implementación más la mensualidad y/o mantenimiento del siguiente mes.</p>

<p><strong>CLÁUSULA DECIMA PRIMERA: (OTROS COSTOS FUERA DE LA OFERTA PRESENTADA)</strong></p>
<p>Para implementaciones, capacitaciones y soporte técnico puede ser realizados por EL PROVEEDOR de manera remota por medio de aplicaciones de meeting ya sea zoom o Google meet elegido por EL PROVEEDOR, exceptuando configuración de impresoras fiscales y formatos preimpreso en medios de impresión, debido a que son trabajos que se requiere realizar en sitio.</p>

<p><strong>CLÁUSULA DECIMA SEGUNDA: (CONFIDENCIALIDAD Y CLÁUSULA PENAL)</strong></p>
<p>a) EL PROVEEDOR y EL CONTRATANTE guardaran la más estricta reserva sobre cualquier información interna de EL PROVEEDOR y/o EL CONTRATANTE, obtenida durante el desarrollo y ejecución del presente contrato. La información sujeta a reserva y confidencialidad es la técnica, administrativa, comercial, financiera, operativa y en general toda aquella que haya sido conocida por EL PROVEEDOR y EL CONTRATANTE, en virtud de los servicios contratados, estándole prohibido hacer uso de esta, para propósitos internos o en favor de terceros.</p>
<p>b) El PROVEEDOR y EL CONTRATANTE no divulgaran, revelaran, ni alteraran la información confidencial o los secretos profesionales de EL PROVEEDOR y EL CONTRATANTE, incluyendo lo que sus funcionarios, directores, ejecutivos, asesores y trabajadores le proporcionen.</p>
<p>EL PROVEEDOR y EL CONTRATANTE no podrá revelar información del negocio para su comercialización, cesión, traspaso, prestación a terceros, copia o reproducción, total o parcial a cualquier persona natural o jurídica.</p>

<p><strong>CLÁUSULA DÉCIMA TERCERA: DISPOSICIONES FINALES</strong></p>
<ul>
    <li>CESIÓN: NINGUNA DE LAS PARTES no podrá ceder total ni parcialmente los derechos que este contrato le otorga, excepto en el caso de que el cesionario sea una compañía subsidiaria o afiliada de lo cual notificará en forma debida a la otra parte.</li>
    <li>ACUERDO COMPLETO: Las partes reconocen que este contrato constituye y expresa el único acuerdo entre ellos en relación con los asuntos aquí referidos. Cualesquiera discusiones, promesas, representaciones y entendimientos previos han sido sustituidos en su totalidad por el presente acuerdo y por lo tanto son inaplicables.</li>
    <li>NO RENUNCIA DE DERECHOS: La omisión por parte de EL CONTRATANTE y EL PROVEEDOR de requerir el cumplimiento estricto de cualesquiera de los acuerdos o de ejercitar cualquier derecho, opción o poder obtenido en este contrato no será nunca considerada como una renuncia implícita de dicho derecho, opción o poder, ni a su derecho de reclamar las indemnizaciones u otros remedios con los que se sancionan el incumplimiento contractual de conformidad con la legislación y con este contrato.</li>
    <li>INDEPENDENCIA: Las partes aquí contratantes son independientes y no tendrán poder alguno para representar a la otra parte ni para vincular a la otra o para asumir o para crear alguna obligación de responsabilidad expresa o implícita a nombre de la otra parte contratante, salvo lo dispuesto de forma expresa en este contrato.</li>
    <li>CONSENTIMIENTO EXPRESO: Manifiestan las partes que la redacción de este contrato representa su voluntad completa y que deroga cualquier entendimiento previo contractual o no entre las partes sobre todo lo acordado y que las cláusulas y el contenido contractual les representa un beneficio mutuo, y que conocen y asumen las consecuencias de toda responsabilidad que las obligaciones de este contrato le generan.</li>
    <li>MODIFICACIONES, ADICIONES U OMISIONES. Toda modificación o cambio de cualquiera de las partes contenidas en los términos del contrato, incluyendo cambio en el alcance de los servicios o que involucren costos adicionales, solamente podrán ser autorizadas por EL CONTRATANTE, el cual deberá elaborar la orden de cambio correspondiente, la que deberá ser firmada por ambas partes para su debida legalización.</li>
</ul>

<p><strong>CLÁUSULA DÉCIMO CUARTA: (ACEPTACIÓN).</strong><br>Finalmente, se procederá a la firma de este contrato por cada una de las partes comparecientes que manifiestan que aceptan todas y cada una de las cláusulas contenidas en el presente contrato, y declaran estar enterados del contenido íntegro de las mismas y de las obligaciones que por las mismas adquieren, previa declaración de buena fe, y firman dos tantos de un mismo tenor</p>

<p><strong>CLAUSULA DECIMO QUINTA: (RESPALDO DE INFORMACIÓN)</strong></p>
<p>SIGESFIN contiene una política de respaldo de información que se detalla a continuación:<br>
<u>VERSION ONCLOUD</u><br>Respaldo de Base de datos nocturnos todos los días. (base de datos).<br>Respaldo Full de toda la aplicación y el dominio, todos los domingos<br>
<u>VERSION PÈRPETUA</u><br>Según plan de mantenimiento contratado con EL PROVEEDOR.<br>El cliente podrá realizar sus respaldos de manera por parte propia.<br>En esta versión el cliente es propietario de la cantidad de licencias cotizadas, más sin embargo no puede ser comercializada por EL CONTRATANTE bajo ningún motivo.</p>
<p><u>FACTURACION DEL SERVICIO DE IMPLEMENTACION Y OTRAS FACTURACIONES EFECTUADAS DE SERVICIOS.</u><br>
Todas las facturaciones se realizan por parte del proveedor una vez cancelado el servicio cotizado.<br>
EL PROVEEDOR Mantendrá en completa discreción y se compromete a no divulgar ya sea de manera escrita o verbal la información almacenada en la base de datos utilizada por el contratante, la cual no puede ser trasferida ni comercializada a terceros.</p>

<p><strong>CLAUSULA DECIMO SEXTA: (GARANTÍA Y SOPORTE TÉCNICO BRONCE)</strong></p>
<ul>
    <li>Para SIGESFIN se brindará una garantía y soporte técnico bronce ilimitado mientras se esté al día con el pago recurrente mensual y/o mantenimiento por el uso del sistema.</li>
    <li>El soporte técnico bronce se limita a realizar aclaraciones y consultas relacionadas con la aplicación SIGESFIN, al uso de esta y de las funcionalidades presentadas.</li>
    <li>El soporte técnico bronce será brindado vía Service Desk integrado, Telefónica, WhatsApp o Email en horario 8x5x4 (De lunes a viernes de 8am a 5pm con un tiempo de respuesta de hasta 4 horas).</li>
    <li>No aplica por mal uso, negligencia, inexperiencia de los usuarios o cualquier otro tipo de daño voluntario, adrede o intencional entre otros, en lo que respecta a la administración del sistema.</li>
    <li>Si durante la solicitud de soporte técnico se determina que el problema tiene su origen en el propio software, se procederá conforme garantía. En caso de que la falla tenga su origen fuera de la aplicación no se considerará un tema de soporte técnico y por lo tanto no se brindará el servicio.</li>
</ul>
<p><u>LA GARANTÍA Y SOPORTE TÉCNICO NO INCLUYE</u></p>
<ul>
    <li>En ningún caso se tomará como garantía y/o soporte técnico un nuevo requerimiento, una vez pasado seis meses de haber salido a producción.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico a problemas de hardware, tales como fallas en los equipos de escritorio, laptops y móviles de uso y propiedad del cliente.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico a problemas relacionados con sistema operativo y/o software de terceros.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico a problemas de virus, malware, spyware y otros.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico cualquier problema que no tenga su origen en la propia aplicación.</li>
    <li>En ningún caso se tomará como garantía y/o soporte técnico si el problema es por problemas de conexión y/o internet del EL CONTRATANTE</li>
</ul>
<p><u>LIMITACIONES</u><br>Nuevos requerimientos por parte del cliente tales como: desarrollos de nuevas funcionalidades, rediseño web, programación específica y otros no contemplados y definidos explícitamente en el alcance no estarán cubiertos. Estos serán sometidos a las instancias correspondientes para su aprobación.</p>

<p>EL CONTRATANTE conviene con EL PROVEEDOR la forma de pago, que detallamos a continuación:<br>
<u>VERSION PRIVATE / PERPETUA</u><br>Un primer pago en concepto al abono de arranque que da inicio a la implementación correspondiente por cincuenta por ciento (50%) del monto de la implementación + 50% de la migración + licencias + módulo de facturación electrónica + la anualidad del hosting cuyos valores en dólares serian el siguiente:</p>
<ul>
    <li>Basado en los montos establecidos podemos determinar que el abono de inicialización del proyecto seria por la suma de <strong>{{Monto del primer pago en letras}}</strong> dólares americanos (US $<strong>{{Monto del primer pago en numeros}}</strong>).</li>
</ul>
<p>Un Segundo pago en concepto de entrega del proyecto de implementación, Capacitación, y Confirmación de éxito al salir en producción y Uso de SIGESFIN Correspondiente al saldo correspondiente a la propuesta arriba, por la suma de <strong>{{Monto del segundo pago en letras}}</strong> Dólares (US $<strong>{{Monto del segundo pago en numeros}}</strong>) el cual debe ser efectuado hasta 30 días después de salida a producción por parte de EL CONTRATANTE como confirmación de aceptación de que todo lo establecido en la propuesta fue entregado.</p>

<div id="cotizacion-container" style="text-align:center; margin: 32px 0;">
    <img id="cotizacion-imagen" src="" alt="" style="max-width:100%; display:none;">
</div>

<p><strong>CLAUSULA DECIMO SEPTIMA: (Fin del Servicio solicitado por parte de EL CONTRATANTE)</strong></p>
<p>En Tal caso que el cliente no requiera el servicio del sistema de gestión para financieras sisgefin o del proveedor PR BUSINESS SOLUTIONS después de haber firmado el contrato y estén los usuarios y le empresa creada se debe cumplir ciertos requerimientos.</p>
<ul>
    <li>Avisar vía correo 30 días de anticipación</li>
    <li>Haber cancelado la cotización de implementación</li>
    <li>En caso de recurrencia o mantenimiento estar al día con los pagos + el mes por entrar.</li>
    <li>El cliente podrá sacar un respaldo de las bases de datos con su debida credenciales</li>
    <li>En caso de que el CONTRATANTE requiera que le extraigamos la base de datos, la misma tendrá un costo facturable a 4 horas, con excepcion de clientes con plan de mantenimiento</li>
</ul>

<table style="width:100%; margin-top:80px; page-break-inside:avoid;">
    <tr>
        <td style="text-align:center; border-top:1px solid #000; width:45%; padding-top:12px;">
            <strong>{{Nombre contratante}}</strong><br>
            {{Nombre de empresa contratada}}<br>
            EL CONTRATANTE
        </td>
        <td style="width:10%;"></td>
        <td style="text-align:center; border-top:1px solid #000; width:45%; padding-top:12px;">
            <strong>{{Nombre de proveedor}}</strong><br>
            {{Nombre de empresa del proveedor}}<br>
            EL PROVEEDOR
        </td>
    </tr>
</table>`;

/* ═══════════════════════════════════
   UTILITY FUNCTIONS
═══════════════════════════════════ */

/** Sanitize plain text to prevent XSS when injected into innerHTML */
function sanitize(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
}

/** Extract unique variable names from template string */
function extractVariables(templateStr) {
    const matches = [...templateStr.matchAll(VARIABLE_REGEX)];
    return [...new Set(matches.map(m => m[1].trim()))];
}

/** Apply CSS zoom transform on document wrapper */
function applyZoom() {
    documentWrapper.style.transform = `scale(${state.zoomLevel})`;
    zoomLabel.textContent = Math.round(state.zoomLevel * 100) + '%';
}

/** Update progress bar and status badge */
function updateProgress() {
    const total   = state.variables.length;
    const filled  = state.variables.filter(v => state.formData[v] && state.formData[v].trim()).length;
    const pct     = total > 0 ? (filled / total) * 100 : 0;

    progressBar.style.width  = pct + '%';
    progressText.textContent = `${filled} / ${total}`;

    const allDone = filled === total && total > 0;
    statusBadge.className = 'status-badge ' + (allDone ? 'status-complete' : 'status-pending');
    statusText.textContent = allDone ? 'Listo para imprimir' : `${total - filled} campo(s) pendiente(s)`;
}

/* ═══════════════════════════════════
   CORE RENDER FUNCTIONS
═══════════════════════════════════ */

/** Build the dynamic form from current variables */
function renderForm() {
    dynamicForm.innerHTML = '';

    if (state.variables.length === 0) {
        dynamicForm.innerHTML = `<p style="color:var(--text-faint);text-align:center;padding:2rem;font-size:0.85rem;">No se detectaron variables.<br>Usa <code>{{Nombre}}</code> en la plantilla.</p>`;
        return;
    }

    state.variables.forEach(varName => {
        const safeId = 'field-' + varName.replace(/\s+/g, '-').toLowerCase().replace(/[^a-z0-9-]/g, '');

        const group = document.createElement('div');
        group.className = 'form-group';

        const label = document.createElement('label');
        label.textContent = varName;
        label.htmlFor = safeId;

        const input = document.createElement('input');
        input.type        = 'text';
        input.className   = 'form-control' + (state.formData[varName] ? ' filled' : '');
        input.id          = safeId;
        input.value       = state.formData[varName] || '';
        input.placeholder = varName + '…';
        input.autocomplete = 'off';

        input.addEventListener('input', () => {
            state.formData[varName] = input.value;
            input.classList.toggle('filled', !!input.value.trim());
            renderPreview();
            updateProgress();
        });

        group.appendChild(label);
        group.appendChild(input);
        dynamicForm.appendChild(group);
    });

    updateProgress();
}

/** Render the document preview with variable substitution */
function renderPreview() {
    let output = templateEditor.value;

    state.variables.forEach(varName => {
        const rawVal = state.formData[varName] || '';
        const safe   = sanitize(rawVal);
        const cls    = rawVal.trim() ? 'filled-var' : 'highlight-var';
        const display = rawVal.trim() ? safe : varName;
        const spanHtml = `<span class="${cls}">${display}</span>`;

        // Escape regex special chars in varName
        const escaped  = varName.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const re       = new RegExp(`\\{\\{\\s*${escaped}\\s*\\}\\}`, 'g');
        output = output.replace(re, spanHtml);
    });

    documentPreview.innerHTML = output;
    injectCotizacionImages();
}

/** After rendering, inject cotización images into the placeholder */
function injectCotizacionImages() {
    const container = documentPreview.querySelector('#cotizacion-container');
    if (!container) return;

    container.innerHTML = '';

    if (state.cotizacaoImgs.length === 0) return;

    state.cotizacaoImgs.forEach((src, i) => {
        const img = document.createElement('img');
        img.src   = src;
        img.alt   = `Cotización página ${i + 1}`;
        img.style.cssText = 'max-width:100%;display:block;margin:0 auto 16px;border:1px solid #ddd;';
        container.appendChild(img);
    });
}

/* ═══════════════════════════════════
   UPDATE FORM FROM TEMPLATE
═══════════════════════════════════ */
function updateFromTemplate() {
    const newVars = extractVariables(templateEditor.value);

    // Preserve existing data; drop orphan keys
    const cleanData = {};
    newVars.forEach(v => { cleanData[v] = state.formData[v] || ''; });
    state.variables = newVars;
    state.formData  = cleanData;

    renderForm();
    renderPreview();

    // Switch to form tab
    tabBtns[0].click();
}

/* ═══════════════════════════════════
   FILE UPLOAD (IMAGE & PDF)
═══════════════════════════════════ */
async function handleFileUpload(file) {
    if (!file) return;

    if (file.type === 'application/pdf') {
        loadingOverlay.style.display = 'flex';
        try {
            const arrayBuffer = await file.arrayBuffer();
            const pdf  = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            const imgs = [];

            for (let pg = 1; pg <= pdf.numPages; pg++) {
                const page     = await pdf.getPage(pg);
                const viewport = page.getViewport({ scale: 1.8 });
                const canvas   = document.createElement('canvas');
                const ctx      = canvas.getContext('2d');
                canvas.width   = viewport.width;
                canvas.height  = viewport.height;
                await page.render({ canvasContext: ctx, viewport }).promise;
                imgs.push(canvas.toDataURL('image/jpeg', 0.85));
            }

            state.cotizacaoImgs = imgs;
            uploadFilename.textContent = `✓ ${file.name} (${pdf.numPages} pág.)`;
        } catch (err) {
            console.error('PDF error:', err);
            uploadFilename.textContent = '⚠ Error al procesar el PDF';
        } finally {
            loadingOverlay.style.display = 'none';
        }
    } else if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = e => {
            state.cotizacaoImgs = [e.target.result];
            uploadFilename.textContent = `✓ ${file.name}`;
            renderPreview();
        };
        reader.readAsDataURL(file);
        return; // renderPreview called in onload
    }

    renderPreview();
}

/* ═══════════════════════════════════
   EVENT LISTENERS
═══════════════════════════════════ */

// Tabs
tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        tabBtns.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        btn.classList.add('active');
        document.getElementById(btn.dataset.target).classList.add('active');
    });
});

// Template update
btnUpdateTemplate.addEventListener('click', updateFromTemplate);

// Print
btnPrint.addEventListener('click', () => window.print());

// File input
uploadInput.addEventListener('change', e => handleFileUpload(e.target.files[0]));

// Drag-and-drop on upload zone
uploadZone.addEventListener('dragover', e => { e.preventDefault(); uploadZone.classList.add('dragover'); });
uploadZone.addEventListener('dragleave', () => uploadZone.classList.remove('dragover'));
uploadZone.addEventListener('drop', e => {
    e.preventDefault();
    uploadZone.classList.remove('dragover');
    const file = e.dataTransfer.files[0];
    if (file) handleFileUpload(file);
});

// Zoom controls
$('btn-zoom-in').addEventListener('click', () => {
    state.zoomLevel = Math.min(state.zoomLevel + 0.1, 2.0);
    applyZoom();
});
$('btn-zoom-out').addEventListener('click', () => {
    state.zoomLevel = Math.max(state.zoomLevel - 0.1, 0.4);
    applyZoom();
});

/* ═══════════════════════════════════
   INIT
═══════════════════════════════════ */
document.addEventListener('DOMContentLoaded', () => {
    templateEditor.value = DEFAULT_TEMPLATE;
    updateFromTemplate();
    applyZoom();
});
