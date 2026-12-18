# Spanish changes to Privacy and Cookies, 2026-12-09 (for the person who checks the Spanish)

The Spanish below is a faithful translation made by Claude. It has NOT been reviewed by a person. The Spanish pins
(`src/legal/es/spanish-sha256.json`, `translated-from.json`) were set so the tests pass; they do not mean it was checked.
Privacy Version goes 2026-12-02 to 2026-12-09 (everyone agrees again). Cookies Version goes 2026-11-27 to 2026-12-09.
Also in the "How long we keep it" paragraph the Spanish now carries the sentences the English (inphox-id) copy already had.

## Privacy

1. Short version
 - EN old: We do not sell or share personal information, and we do not use it for advertising.
 - EN new: We do not sell or share personal information (as California law uses those words), and we do not use it for advertising.
 - ES old: No vendemos ni compartimos información personal y no la usamos para publicidad.
 - ES new: No vendemos ni compartimos información personal (en el sentido que la ley de California da a esas palabras) y no la usamos para publicidad.

2. Notice at collection
 - EN old: ...and never sell or share them.
 - EN new: ...and do not sell or share them (as California law uses those words).
 - ES old: ...y nunca los vendemos ni compartimos.
 - ES new: ...y no los vendemos ni compartimos (en el sentido que la ley de California da a esas palabras).

3. Early location reading (Diagnostics app)
 - EN old: ...asks the phone for its precise location (and for location permission, if the phone has not given it yet) so the location test can finish quickly; that reading stays on the phone and is dropped when the session ends, unless the location test passes.
 - EN new: ...asks the phone for its precise location right away (and for location permission, if the phone has not given it yet) so the location test can finish quickly. That early reading stays on the phone and is thrown away when the session ends, unless the location test passes; a passing test keeps its location with its result, as described next.
 - ES old: ...la app pide al teléfono su ubicación precisa (y el permiso de ubicación, ...) para que la prueba de ubicación termine rápido; esa lectura se queda en el teléfono y se descarta al terminar la sesión, salvo que la prueba de ubicación se apruebe.
 - ES new: ...la app pide al teléfono su ubicación precisa de inmediato (y el permiso de ubicación, ...) para que la prueba de ubicación termine rápido. Esa lectura anticipada se queda en el teléfono y se descarta al terminar la sesión, salvo que la prueba de ubicación se apruebe; una prueba aprobada guarda su ubicación con su resultado, como se describe a continuación.

4. What we share (service-provider types)
 - EN old: (hosting, payments, email and text delivery, address checking, device data sources)
 - EN new: (hosting, payments, email and text delivery, address checking, shipping, maps, device data sources)
 - ES old: (alojamiento, pagos, envío de correos y mensajes de texto, verificación de direcciones, fuentes de datos de dispositivos)
 - ES new: (... verificación de direcciones, envíos, mapas, fuentes de datos de dispositivos)

5. Staff access
 - EN old: Every look is logged.   EN new: We log staff access.
 - ES old: Cada consulta queda registrada.   ES new: Registramos el acceso del personal.

6. How long we keep it
 a. EN old: Earlier phones and addresses: ...   EN new: Phone numbers and addresses you replaced: ...
    ES old: Teléfonos y direcciones anteriores: ...   ES new: Números de teléfono y direcciones que reemplazaste: ...
 b. EN added after "...the web address our billing account for it is named after": (a web address can be made from your name; for an unpaid request it stays until that billing account is deleted, as described below)
    ES added: (una dirección web puede formarse a partir de tu nombre; si la solicitud no se pagó, se queda hasta que se elimine esa cuenta de facturación, como se describe más abajo)
 c. EN old: Billing accounts ... never paid ...: 90 days after that request ends, or 90 days after you delete your account, we delete the billing account and the customer record ... with its business name and any saved card; our log...
    EN new: ...: a clean-up we are rolling out deletes the billing account and the customer record ..., with its business name and any saved card, 90 days after that request ends, or 90 days after you delete your account, unless our billing records still need it, and the same clean-up then frees the web address it was named after; our log...
    ES new: ...: una limpieza que estamos poniendo en marcha elimina la cuenta de facturación y el registro de cliente ..., con su nombre de negocio y cualquier tarjeta guardada, 90 días después de que termina esa solicitud, o 90 días después de que eliminas tu cuenta, salvo que nuestros registros de facturación todavía la necesiten, y esa misma limpieza libera entonces la dirección web con la que se nombró; nuestro registro...
 d. EN old: When you delete your account we delete or de-identify the rest within 30 days, except what we must keep for those reasons.
    EN new: When you delete your account we delete or de-identify the rest of your personal account information within 30 days, except what we must keep for those reasons and the web addresses described above, which stay until their billing account is deleted. The records your shop keeps in inphox (inventory, customers, sales, purchases, invoices and check history) can be exported for 90 days after the account ends, as section 10 of our Terms of Service says, and we may then delete them, except what the law makes us keep.
    ES old: Cuando eliminas tu cuenta, eliminamos o desidentificamos el resto dentro de 30 días, salvo lo que debamos conservar por esas razones.
    ES new: ...eliminamos o desidentificamos el resto de tu información personal de la cuenta dentro de 30 días, salvo lo que debamos conservar por esas razones y las direcciones web descritas arriba, que se quedan hasta que se elimine su cuenta de facturación. Los registros que tu tienda guarda en inphox (inventario, clientes, ventas, compras, facturas e historial de comprobaciones) pueden exportarse durante los 90 días posteriores a que termina la cuenta, como dice la sección 10 de nuestros Términos de servicio, y después podemos eliminarlos, salvo lo que la ley nos obligue a conservar.

7. Do Not Track
 - EN old: ...and no other company collects information about your activity over time or across websites through inphox.
 - EN new: ...and the website loads no other company's trackers or advertising that collect information about your activity over time or across websites. Our hosting provider sees the requests it serves, as any host does.
 - ES old: ...y ninguna otra empresa recopila información sobre tu actividad a lo largo del tiempo o entre sitios web a través de inphox.
 - ES new: ...y el sitio web no carga rastreadores ni publicidad de otras empresas que recopilen información sobre tu actividad a lo largo del tiempo o entre sitios web. Nuestro proveedor de alojamiento ve las solicitudes que atiende, como cualquier servidor.

## Cookies, section 2
 - EN old: It goes only to inphox's own servers and is stored without cookies, IP address or other personal details; no other company sees it, and visit counts are never added to a sales or marketing system.
 - EN new: It goes only to inphox's own servers, and the count itself holds no name, email or other account detail. Like any request, it reaches them with your browser's internet address, and if you are signed in to inphox Autograding in the same browser, your browser may send that sign-in cookie with it. We do not give it to advertisers or other companies, and visit counts are never added to a sales or marketing system.
 - ES old: Se envía únicamente a los servidores de inphox y se guarda sin cookies, sin dirección IP ni otros datos personales; ninguna otra empresa lo ve, y los conteos de visitas nunca se agregan a un sistema de ventas o marketing.
 - ES new: Se envía únicamente a los servidores de inphox, y el conteo en sí no contiene nombre, correo electrónico ni otros datos de cuenta. Como cualquier solicitud, llega a ellos con la dirección de internet de tu navegador y, si has iniciado sesión en inphox Autograding en el mismo navegador, tu navegador puede enviar con él esa cookie de inicio de sesión. No lo entregamos a anunciantes ni a otras empresas, y los conteos de visitas nunca se agregan a un sistema de ventas o marketing.

## Chris-approved Spanish fixes (2026-12-09), from the independent review (inphox-ops REVIEW_spanish_1208.md)
privacy.txt: "historial de comprobaciones" -> "historial de revisiones"; "Términos de servicio" -> "Términos del servicio"; "esa cookie de sesión" -> "esa cookie de inicio de sesión"; "como cualquier servidor" -> "como cualquier proveedor de alojamiento"; "nombre público" -> "nombre de usuario público" (3 places).
cookies.txt: "El sitio web no usa cookies." -> "El sitio web no establece ninguna cookie."
Left as is on purpose: "Exportar datos" (UI label question). Spanish pin (es/spanish-sha256.json, privacy) updated to the new hash. Still NOT checked by a human Spanish-speaking legal reviewer.
