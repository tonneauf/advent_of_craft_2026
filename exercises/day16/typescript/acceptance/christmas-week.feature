Feature: Christmas week pay, as promised to the union

  Rule: Article 1, an elf on call in Christmas week is paid the on-call way, whatever run pays them

    Scenario: A day elf on call is paid twice their rate for every hour logged
      Given a day elf paid 14.00 an hour who logged 40 hours
      And the elf is on call
      When the standard run pays the elf for Christmas week
      Then the elf is paid 1120.00 on call

  Rule: Article 2, an elf working on Christmas week is paid 50 cents more

    Scenario: A day elf is paid with an additional 50 cents by hour logged
      Given a day elf paid 14.00 an hour who logged 40 hours
      When the standard run pays the elf for Christmas week
      Then the elf is paid 580.00

    Scenario: A night elf is paid with an additional 50 cents by hour logged
      Given a night elf paid 14.00 an hour who logged 40 hours
      When the night shift run pays the elf for Christmas week
      Then the elf is paid 612.00

    Scenario: A peak season elf is paid with an additional 50 cents by hour logged
      Given a night elf paid 14.00 an hour who logged 40 hours
      When the peak season run pays the elf for Christmas week
      Then the elf is paid 668.00

    Scenario: A peak season day elf is paid with an additional 50 cents by hour logged
      Given a day elf paid 14.00 an hour who logged 40 hours
      When the peak season run pays the elf for Christmas week
      Then the elf is paid 636.00

  Rule: Article 3, a night elf that was not on call on Christmas week should rest

    Scenario: A night elf is not paid when he was not on call and did not rest enough
      Given a night elf paid 14.00 an hour who logged 40 hours
      And the elf is not on call
      And the elf slept 7 hours
      When the night shift run pays the elf for Christmas week
      Then the run refuses to pay the elf

    Scenario: A night elf is paid when he was not on call and rested exactly 8 hours
      Given a night elf paid 14.00 an hour who logged 40 hours
      And the elf is not on call
      And the elf slept 8 hours
      When the night shift run pays the elf for Christmas week
      Then the elf is paid 612.00

    Scenario: A peak season night elf is not paid when he was not on call and did not rest enough
      Given a night elf paid 14.00 an hour who logged 40 hours
      And the elf is not on call
      And the elf slept 7 hours
      When the peak season run pays the elf for Christmas week
      Then the run refuses to pay the elf

    Scenario: A peak season night elf is paid when he was not on call and rested exactly 8 hours
      Given a night elf paid 14.00 an hour who logged 40 hours
      And the elf is not on call
      And the elf slept 8 hours
      When the peak season run pays the elf for Christmas week
      Then the elf is paid 668.00
