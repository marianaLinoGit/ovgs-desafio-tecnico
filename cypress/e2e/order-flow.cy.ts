describe("Fluxo operacional de ordens de venda", () => {
  beforeEach(() => {
    cy.visit("/");
    cy.contains("Inicializando sistema...", { timeout: 1000 }).should("not.exist");
  });

  it("percorre cadastro, criação, agendamento e auditoria", () => {
    cy.contains("Painel Operacional").should("be.visible");

    cy.visit("/ordens");
    cy.get('[data-testid="order-row"]').should("have.length.at.least", 1);

    cy.get('[data-testid="order-row"]').first().contains("Detalhes").click();
    cy.get('[data-testid="order-status-stepper"]').should("be.visible");
    cy.contains("Planejada").should("be.visible");
    cy.contains("Nenhuma transição manual disponível").should("be.visible");

    cy.visit("/agendamento");
    cy.get('[data-testid="schedulable-order-OV-2026-0001"]').click();

    const deliveryDate = "2026-08-15";
    cy.get('[data-testid="schedule-date"]').type(deliveryDate);
    cy.get('[data-testid="schedule-start"]').clear().type("09:00");
    cy.get('[data-testid="schedule-end"]').clear().type("12:00");
    cy.get('[data-testid="schedule-confirmed"]').select("true");
    cy.get('[data-testid="schedule-submit"]').click();
    cy.confirmDialog();

    cy.contains("Agendamento confirmado com sucesso.").should("be.visible");

    cy.visit("/ordens");
    cy.contains("OV-2026-0001")
      .parents('[data-testid="order-row"]')
      .within(() => {
        cy.contains("Agendada");
      });

    cy.visit("/auditoria");
    cy.get('[data-testid="audit-row"]').should("have.length.at.least", 1);
    cy.contains("Agendamento alterado").should("be.visible");
    cy.contains("Ordem OV-2026-0001").should("be.visible");
  });

  it("cria nova ordem de venda", () => {
    cy.visit("/ordens/nova");

    cy.get('select[name="customerId"]').select(1);
    cy.get('select[name="transportTypeId"]').should("not.be.disabled");
    cy.get('select[name="transportTypeId"]').select(1);

    cy.get("form").within(() => {
      cy.get("select").eq(2).select(1);
    });

    cy.contains("button", "Criar ordem").click();
    cy.url().should("match", /\/ordens\/.+/);
    cy.get('[data-testid="order-status-stepper"]').should("be.visible");
    cy.contains("Criada").should("be.visible");
  });
});
