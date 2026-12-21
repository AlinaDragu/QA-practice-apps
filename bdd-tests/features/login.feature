@ui
Feature: Login page
  As a Meridian client
  I want to log in to my account
  So that I can see my account

Background:
  Given Ana Pop opens the login page

@smoke
Scenario: Login successful with demo account
  When she logs in with email "client@meridian.ro" and password "Parola123"
  Then she sees the message "Autentificare reușită. Te redirecționăm..."

@negative @known-bug @bug-2
Scenario: Login with valid email and wrong password
  When she logs in with email "client@meridian.ro" and password "Parola678"
  Then she sees the message "Parola introdusă este greșită."

@negative @known-bug @bug-1
Scenario Outline: Login with an empty field
    When she logs in with email "<email>" and password "<password>"
    Then she sees the message "<message>"

    Examples:
      | email                | password    | message                             |
      |                      | Parola123   | Adresa de email este obligatorie.   |
      | client@meridian.ro   |             | Parola este obligatorie.            |