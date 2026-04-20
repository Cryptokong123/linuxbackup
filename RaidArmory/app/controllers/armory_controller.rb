class ArmoryController < ApplicationController
  before_action :find_user

  def show
    @user_champions = @user.user_champions
                           .includes(:champion, :artifacts)
                           .order("champions.name")
    @dungeon_progress = @user.dungeon_progress
    @teams = @user.teams
    set_og_tags
  end

  def team
    @team = @user.teams.find_by!(share_token: params[:share_token])
    @user_champions = @team.user_champion_records.includes(:champion, :artifacts)
  end

  private

  def find_user
    @user = User.find_by!(username: params[:username])
  rescue ActiveRecord::RecordNotFound
    render file: "public/404.html", status: :not_found
  end

  def set_og_tags
    @og_title = "#{@user.username}'s Armory — RaidArmory"
    @og_description = "#{@user.username} has #{@user.user_champions.count} champions. Arena: #{@user.arena_rank} #{@user.arena_tier}."
    @og_url = armory_url(@user.username)
  end
end
