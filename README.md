# Agenda Fácil — Sistema de agendamento
> **Demonstração ao vivo:** [https://jacielefreitas63-tech.github.io/sistema-agendamento/](https://jacielefreitas63-tech.github.io/sistema-agendamento/)
>
> ![Print do projeto](screenshot.svg)


Sistema de agendamento fictício para clínicas e salões, criado como projeto de portfólio robusto.

## O que o sistema faz

- Agendamento em 4 passos: serviço, profissional, data e horário
- Profissionais filtrados por serviço — cada profissional só aparece nos serviços que atende
- Horários de 08:00 às 18:00, a cada 30 minutos, com os ocupados bloqueados
- Validação: sem data passada, sem horário duplicado para o mesmo profissional, sem horário já passado no dia de hoje
- Resumo do agendamento em tempo real, com serviço, profissional, data, horário, duração e valor
- Lista de agendamentos com filtros (próximos, todos, hoje, cancelados)
- Cancelamento de agendamento
- Painel simples: agendamentos ativos, agendamentos de hoje, próximo horário e serviço mais agendado
- Agenda do dia
- Seção de serviços e preços
- Layout mobile-first e responsivo, com menu mobile
- Dados salvos em `localStorage` — nada é enviado para um servidor

## Serviços de exemplo

| Serviço | Duração | Valor |
| --- | --- | --- |
| Consulta — Clínica Geral | 30 min | R$ 150 |
| Consulta — Cardiologia | 40 min | R$ 200 |
| Consulta — Pediatria | 30 min | R$ 180 |
| Consulta — Ginecologia | 40 min | R$ 180 |
| Check-up Completo | 60 min | R$ 350 |
| Retorno | 20 min | R$ 100 |

Profissionais de exemplo: Dra. Ana Ribeiro (Clínica Geral), Dr. Carlos Mendes (Cardiologia), Dra. Beatriz Lima (Pediatria) e Dra. Camila Souza (Ginecologia).

## Tecnologias

- HTML5 semântico
- CSS3 (sem frameworks)
- JavaScript puro (sem bibliotecas)
- `localStorage` para persistir os agendamentos no navegador

## Como rodar

Abra o arquivo `index.html` no navegador, ou use um servidor local:

```bash
python3 -m http.server 8000
```

Depois acesse `http://localhost:8000`.

Para testar: escolha um serviço, um profissional, uma data e um horário livre, confirme e veja o agendamento na lista e no painel. Tente agendar o mesmo horário com o mesmo profissional — o horário aparece bloqueado. O botão "Limpar dados de demonstração" apaga os agendamentos salvos neste navegador.

## Observação

Projeto fictício, criado apenas para demonstração e portfólio. Profissionais, serviços, preços, horários e depoimentos são exemplos — troque pelos dados reais do seu negócio antes de usar em produção. Não há backend, pagamento ou envio de dados.

---

Projeto de portfólio de Jacyelle Freitas — [github.com/jacielefreitas63-tech](https://github.com/jacielefreitas63-tech)
