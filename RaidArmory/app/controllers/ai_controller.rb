class AiController < ApplicationController
  before_action :require_login

  def team_advice
    user_champions = current_user.user_champions.includes(:champion).limit(100)
    roster_summary = user_champions.map do |uc|
      "#{uc.champion.name} (#{uc.champion.rarity}, #{uc.champion.role}, #{uc.star_rank}★ Lv#{uc.level})"
    end.join(", ")

    service = AiTeamAdviceService.new(roster_summary)
    result = service.call

    render json: { advice: result }
  rescue => e
    render json: { error: e.message }, status: :unprocessable_entity
  end
end
