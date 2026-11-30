package com.queseria.api_gateway.filter;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.cloud.gateway.filter.GatewayFilter;
import org.springframework.cloud.gateway.filter.factory.AbstractGatewayFilterFactory;
import org.springframework.core.io.buffer.DataBuffer;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;

import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.List;

@Component
public class AuthenticationFilter extends AbstractGatewayFilterFactory<AuthenticationFilter.Config> {

    @Value("${jwt.secret}")
    private String secreto;

    public AuthenticationFilter() {
        super(Config.class);
    }

    public static class Config {
    }

    @Override
    public GatewayFilter apply(Config config) {

        return (exchange, chain) -> {

            String path = exchange.getRequest().getURI().getPath();
            String method = exchange.getRequest().getMethod().name();

            boolean esProducto = coincideRuta(path, "/api/v1/producto");
            boolean esPedido = coincideRuta(path, "/api/v1/pedidos");

            // 1. Permitir solicitudes CORS.
            if ("OPTIONS".equals(method)) {
                return chain.filter(exchange);
            }

            // 2. Obtener la cabecera Authorization.
            String authHeader = exchange.getRequest()
                    .getHeaders()
                    .getFirst(HttpHeaders.AUTHORIZATION);

            // 3. Permitir consultas públicas del catálogo.
            if (authHeader == null && "GET".equals(method) && esProducto) {

                ServerHttpRequest requestPublica = exchange.getRequest()
                        .mutate()
                        .headers(headers -> {
                            headers.remove("X-User-Username");
                            headers.remove("X-User-Roles");
                        })
                        .build();

                return chain.filter(exchange.mutate()
                        .request(requestPublica)
                        .build());
            }

            // 4. Verificar que exista un token.
            if (authHeader == null || !authHeader.startsWith("Bearer ")) {
                return onError(
                        exchange,
                        "Token de autenticación faltante o inválido.",
                        HttpStatus.UNAUTHORIZED
                );
            }

            String token = authHeader.substring(7);

            try {

                // 5. Validar firma y expiración del JWT.
                Claims claims = Jwts.parserBuilder()
                        .setSigningKey(
                                Keys.hmacShaKeyFor(
                                        secreto.getBytes(StandardCharsets.UTF_8)
                                )
                        )
                        .build()
                        .parseClaimsJws(token)
                        .getBody();

                String username = claims.getSubject();

                List<?> roles = claims.get("roles", List.class);

                if (username == null || username.isBlank()
                        || roles == null || roles.isEmpty()) {

                    return onError(
                            exchange,
                            "El token no contiene información válida del usuario.",
                            HttpStatus.UNAUTHORIZED
                    );
                }

                // 6. Identificar los roles.
                boolean esAdministrador = roles.contains("ADMINISTRADOR");
                boolean esVendedor = roles.contains("VENDEDOR");
                boolean esCliente = roles.contains("CLIENTE");

                boolean autorizado = false;

                // ADMINISTRADOR: acceso completo.
                if (esAdministrador) {

                    autorizado = true;

                // VENDEDOR: solo consultas de productos y pedidos.
                } else if (esVendedor) {

                    autorizado = "GET".equals(method)
                            && (esProducto || esPedido);

                // CLIENTE: acceso al catálogo de la tienda.
                } else if (esCliente) {

                    autorizado = "GET".equals(method) && esProducto;
                }

                // 7. Bloquear operaciones no autorizadas.
                if (!autorizado) {

                    return onError(
                            exchange,
                            "No tienes permisos para realizar esta operación.",
                            HttpStatus.FORBIDDEN
                    );
                }

                // 8. Enviar información validada al microservicio.
                String rolesStr = String.join(",",
                        roles.stream()
                                .map(Object::toString)
                                .toList());

                ServerHttpRequest requestMutada = exchange.getRequest()
                        .mutate()
                        .headers(headers -> {
                            headers.set("X-User-Username", username);
                            headers.set("X-User-Roles", rolesStr);
                        })
                        .build();

                return chain.filter(exchange.mutate()
                        .request(requestMutada)
                        .build());

            } catch (Exception e) {

                return onError(
                        exchange,
                        "El token JWT ha expirado o su firma es inválida.",
                        HttpStatus.UNAUTHORIZED
                );
            }
        };
    }

    // Verifica la ruta exacta o sus subrutas.
    private boolean coincideRuta(String path, String ruta) {
        return path.equals(ruta) || path.startsWith(ruta + "/");
    }

    private Mono<Void> onError(
            ServerWebExchange exchange,
            String err,
            HttpStatus httpStatus) {

        ServerHttpResponse response = exchange.getResponse();

        response.setStatusCode(httpStatus);

        response.getHeaders().set(
                HttpHeaders.CONTENT_TYPE,
                "application/json;charset=UTF-8"
        );

        String jsonResponse = String.format(
                "{\"timestamp\": \"%s\", \"status\": %d, \"error\": \"%s\", \"mensaje\": \"%s\"}",
                LocalDateTime.now(),
                httpStatus.value(),
                httpStatus.getReasonPhrase(),
                err
        );

        DataBuffer buffer = response.bufferFactory()
                .wrap(jsonResponse.getBytes(StandardCharsets.UTF_8));

        return response.writeWith(Mono.just(buffer));
    }
}